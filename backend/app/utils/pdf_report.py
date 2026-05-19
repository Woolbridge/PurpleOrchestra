from io import BytesIO
from datetime import timezone, datetime as dt_cls

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table,
    TableStyle, HRFlowable, Preformatted,
)
from reportlab.lib.enums import TA_CENTER


PURPLE = colors.HexColor('#7c3aed')
DARK   = colors.HexColor('#1f2937')
GRAY   = colors.HexColor('#6b7280')
ALT_BG = colors.HexColor('#f3f4f6')
LOG_BG = colors.HexColor('#f9fafb')
BORDER = colors.HexColor('#d1d5db')

STATUS_COLORS = {
    'DETECTED':                  colors.HexColor('#16a34a'),
    'PARTIAL':                   colors.HexColor('#d97706'),
    'MISSED':                    colors.HexColor('#dc2626'),
    'EXECUTION_FAILED':          colors.HexColor('#dc2626'),
    'REJECTED_BY_SAFETY_FILTER': colors.HexColor('#dc2626'),
    'RUNNING':                   colors.HexColor('#2563eb'),
    'PENDING':                   colors.HexColor('#6b7280'),
    'ENV_NOT_COMPATIBLE':        colors.HexColor('#9333ea'),
    'NOT_TESTABLE_AUTOMATICALLY':colors.HexColor('#9333ea'),
}


def _fmt_dt(d) -> str:
    return d.strftime('%Y-%m-%d %H:%M:%S UTC') if d else '—'


def _duration(run) -> str:
    if not run.ended_at or not run.started_at:
        return 'In progress'
    s = int((run.ended_at - run.started_at).total_seconds())
    return f'{s // 60}m {s % 60}s' if s >= 60 else f'{s}s'


def _kv_table(rows: list, widths: list) -> Table:
    tbl = Table(rows, colWidths=widths, repeatRows=1)
    tbl.setStyle(TableStyle([
        ('FONTSIZE',     (0, 0), (-1, -1), 9),
        ('VALIGN',       (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING',   (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING',(0, 0), (-1, -1), 5),
        ('LEFTPADDING',  (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ('GRID',         (0, 0), (-1, -1), 0.4, BORDER),
        ('BACKGROUND',   (0, 0), (-1,  0), PURPLE),
        ('TEXTCOLOR',    (0, 0), (-1,  0), colors.white),
        ('FONTNAME',     (0, 0), (-1,  0), 'Helvetica-Bold'),
        ('FONTNAME',     (0, 1), ( 0, -1), 'Helvetica-Bold'),
        ('ROWBACKGROUNDS',(0, 1), (-1, -1), [colors.white, ALT_BG]),
    ]))
    return tbl


def generate_run_pdf(run, rule_obj, target_obj, alerts: list) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4,
        rightMargin=2*cm, leftMargin=2*cm,
        topMargin=2*cm, bottomMargin=2*cm)

    base = getSampleStyleSheet()
    s_title  = ParagraphStyle('t1', parent=base['Normal'],
        fontSize=22, textColor=PURPLE, fontName='Helvetica-Bold', spaceAfter=3)
    s_sub    = ParagraphStyle('t2', parent=base['Normal'],
        fontSize=9, textColor=GRAY, spaceAfter=8)
    s_h2     = ParagraphStyle('h2', parent=base['Normal'],
        fontSize=12, textColor=DARK, fontName='Helvetica-Bold',
        spaceBefore=14, spaceAfter=5)
    s_body   = ParagraphStyle('bd', parent=base['Normal'],
        fontSize=9, textColor=DARK, leading=13)
    s_footer = ParagraphStyle('ft', parent=base['Normal'],
        fontSize=7, textColor=GRAY, alignment=TA_CENTER)

    elems = []

    # ── Title ────────────────────────────────────────────────────────────────
    elems.append(Paragraph(f'Run Report — #{run.id}', s_title))
    gen_ts = dt_cls.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    elems.append(Paragraph(f'UUID: {run.run_uuid}   |   Generated: {gen_ts}', s_sub))
    elems.append(HRFlowable(width='100%', thickness=1.5, color=PURPLE, spaceAfter=8))

    # ── Status Banner ────────────────────────────────────────────────────────
    sc = STATUS_COLORS.get(run.status, GRAY)
    s_status = ParagraphStyle('st', parent=base['Normal'],
        fontSize=13, textColor=colors.white, backColor=sc,
        fontName='Helvetica-Bold', alignment=TA_CENTER,
        borderPad=8, spaceAfter=10)
    elems.append(Paragraph(run.status.replace('_', ' '), s_status))

    # ── Summary ──────────────────────────────────────────────────────────────
    elems.append(Paragraph('Summary', s_h2))
    tgt = (f'{target_obj.name}  ({target_obj.ip})  [{target_obj.platform}]'
           if target_obj else f'Target #{run.target_id}')
    rule_lbl = '—'
    if rule_obj:
        rule_lbl = f'{rule_obj.wazuh_rule_id} — {rule_obj.title}'
    elif getattr(run, 'wazuh_rule_id', None):
        rule_lbl = run.wazuh_rule_id

    elems.append(_kv_table([
        ['Field', 'Value'],
        ['Run ID',          str(run.id)],
        ['Mode',            run.mode.capitalize()],
        ['Target',          tgt],
        ['Rule',            rule_lbl],
        ['Status',          run.status.replace('_', ' ')],
        ['Started',         _fmt_dt(run.started_at)],
        ['Ended',           _fmt_dt(run.ended_at)],
        ['Duration',        _duration(run)],
        ['Detection Delay',
            f'{run.detection_delay_seconds}s'
            if run.detection_delay_seconds is not None else '—'],
    ], [4*cm, 12.5*cm]))

    # ── Rule Details ─────────────────────────────────────────────────────────
    if rule_obj:
        elems.append(Paragraph('Rule Details', s_h2))
        groups = ', '.join(rule_obj.groups_json) if rule_obj.groups_json else '—'
        desc   = (rule_obj.description or '—')[:400]
        elems.append(_kv_table([
            ['Field',          'Value'],
            ['Wazuh Rule ID',  rule_obj.wazuh_rule_id or '—'],
            ['Title',          rule_obj.title or '—'],
            ['Level',          str(rule_obj.level) if rule_obj.level is not None else '—'],
            ['Platform',       rule_obj.platform or '—'],
            ['Groups',         groups],
            ['ATT&CK Technique', rule_obj.mapped_technique or '—'],
            ['Testability',    rule_obj.testability_status or '—'],
            ['Description',    desc],
        ], [4*cm, 12.5*cm]))

    # ── Observed Alerts ───────────────────────────────────────────────────────
    elems.append(Paragraph(f'Observed Alerts ({len(alerts)})', s_h2))
    if alerts:
        alert_rows = [['Rule ID', 'Level', 'Groups', 'Timestamp']]
        for a in alerts:
            grps = ', '.join(a.rule_groups_json) if a.rule_groups_json else '—'
            ts   = a.alert_timestamp.strftime('%Y-%m-%d %H:%M:%S') if a.alert_timestamp else '—'
            alert_rows.append([
                a.wazuh_rule_id or '—',
                str(a.rule_level) if a.rule_level is not None else '—',
                grps[:60] + ('…' if len(grps) > 60 else ''),
                ts,
            ])
        atbl = Table(alert_rows, colWidths=[3*cm, 1.8*cm, 8.2*cm, 3.5*cm], repeatRows=1)
        atbl.setStyle(TableStyle([
            ('FONTSIZE',      (0, 0), (-1, -1), 8),
            ('VALIGN',        (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING',    (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING',   (0, 0), (-1, -1), 6),
            ('RIGHTPADDING',  (0, 0), (-1, -1), 6),
            ('GRID',          (0, 0), (-1, -1), 0.4, BORDER),
            ('BACKGROUND',    (0, 0), (-1,  0), PURPLE),
            ('TEXTCOLOR',     (0, 0), (-1,  0), colors.white),
            ('FONTNAME',      (0, 0), (-1,  0), 'Helvetica-Bold'),
            ('ROWBACKGROUNDS',(0, 1), (-1, -1), [colors.white, ALT_BG]),
        ]))
        elems.append(atbl)
    else:
        elems.append(Paragraph('No alerts observed during this run.', s_body))

    # ── Execution Log ─────────────────────────────────────────────────────────
    elems.append(Paragraph('Execution Log', s_h2))
    if run.execution_log:
        lines = run.execution_log.split('\n')
        if len(lines) > 200:
            lines = lines[:200] + [f'... [{len(lines) - 200} more lines truncated]']
        s_pre = ParagraphStyle('pre', parent=base['Code'],
            fontName='Courier', fontSize=7, leading=10)
        log_flowable = Preformatted('\n'.join(ln[:120] for ln in lines), s_pre)
        log_box = Table([[log_flowable]], colWidths=[16.5*cm])
        log_box.setStyle(TableStyle([
            ('BACKGROUND',    (0, 0), (-1, -1), LOG_BG),
            ('BOX',           (0, 0), (-1, -1), 0.5, BORDER),
            ('LEFTPADDING',   (0, 0), (-1, -1), 8),
            ('RIGHTPADDING',  (0, 0), (-1, -1), 8),
            ('TOPPADDING',    (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        elems.append(log_box)
    else:
        elems.append(Paragraph('No execution log available.', s_body))

    # ── Notes ─────────────────────────────────────────────────────────────────
    if run.notes:
        elems.append(Paragraph('Notes', s_h2))
        elems.append(Paragraph(run.notes, s_body))

    # ── Footer ────────────────────────────────────────────────────────────────
    elems.append(Spacer(1, 0.6*cm))
    elems.append(HRFlowable(width='100%', thickness=0.5, color=GRAY))
    elems.append(Paragraph(
        'Generated by Purple Team Platform — Automated Security Testing',
        s_footer))

    doc.build(elems)
    return buf.getvalue()
