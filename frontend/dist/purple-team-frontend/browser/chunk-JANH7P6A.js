import {
  KpisService
} from "./chunk-EPIXWX6S.js";
import "./chunk-FSMHVVV4.js";
import {
  CommonModule,
  NgForOf,
  NgIf,
  RouterLink,
  RouterModule,
  catchError,
  forkJoin,
  inject,
  of,
  ɵsetClassDebugInfo,
  ɵɵStandaloneFeature,
  ɵɵadvance,
  ɵɵclassMap,
  ɵɵdefineComponent,
  ɵɵelement,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵnextContext,
  ɵɵproperty,
  ɵɵreference,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1
} from "./chunk-2ETGY2NS.js";

// src/app/pages/coverage/coverage.component.ts
function CoverageComponent_div_24_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 15)(1, "div", 16)(2, "div", 3);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(4, "div", 4);
    \u0275\u0275text(5, "Techniques in Matrix");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(6, "div", 16)(7, "div", 17);
    \u0275\u0275text(8);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "div", 4);
    \u0275\u0275text(10, "Tested");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(11, "div", 16)(12, "div", 18);
    \u0275\u0275text(13);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(14, "div", 4);
    \u0275\u0275text(15, "Well Detected (\u226580%)");
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(ctx_r0.totalTechniques);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(ctx_r0.testedTechniques);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(ctx_r0.wellDetectedTechniques);
  }
}
function CoverageComponent_div_25_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 19)(1, "span", 20);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, "Loading coverage data... ");
    \u0275\u0275elementEnd();
  }
}
function CoverageComponent_ng_container_26_div_1_th_6_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "th", 27)(1, "div", 28);
    \u0275\u0275text(2);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const tactic_r2 = ctx.$implicit;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(ctx_r0.tacticLabels[tactic_r2] || tactic_r2);
  }
}
function CoverageComponent_ng_container_26_div_1_tr_8_td_4_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "td", 33)(1, "div", 34);
    \u0275\u0275text(2);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const tactic_r3 = ctx.$implicit;
    const technique_r4 = \u0275\u0275nextContext().$implicit;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r0.getCellClass(ctx_r0.getCell(technique_r4, tactic_r3)));
    \u0275\u0275property("title", ctx_r0.getCell(technique_r4, tactic_r3) ? technique_r4 + " / " + tactic_r3 + ": " + ctx_r0.getCellLabel(ctx_r0.getCell(technique_r4, tactic_r3)) : "Untested");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r0.getCellLabel(ctx_r0.getCell(technique_r4, tactic_r3)), " ");
  }
}
function CoverageComponent_ng_container_26_div_1_tr_8_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "tr", 29)(1, "td", 30)(2, "span", 31);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(4, CoverageComponent_ng_container_26_div_1_tr_8_td_4_Template, 3, 4, "td", 32);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const technique_r4 = ctx.$implicit;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(technique_r4);
    \u0275\u0275advance();
    \u0275\u0275property("ngForOf", ctx_r0.tactics);
  }
}
function CoverageComponent_ng_container_26_div_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 22)(1, "table", 23)(2, "thead")(3, "tr")(4, "th", 24);
    \u0275\u0275text(5, "Technique");
    \u0275\u0275elementEnd();
    \u0275\u0275template(6, CoverageComponent_ng_container_26_div_1_th_6_Template, 3, 1, "th", 25);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(7, "tbody");
    \u0275\u0275template(8, CoverageComponent_ng_container_26_div_1_tr_8_Template, 5, 2, "tr", 26);
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext(2);
    \u0275\u0275advance(6);
    \u0275\u0275property("ngForOf", ctx_r0.tactics);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", ctx_r0.techniques);
  }
}
function CoverageComponent_ng_container_26_ng_template_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 35)(1, "span", 36);
    \u0275\u0275text(2, "grid_view");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "p", 37);
    \u0275\u0275text(4, "No coverage data yet");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(5, "p", 38);
    \u0275\u0275text(6, "Run scenarios and rules to populate the ATT&CK coverage matrix.");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(7, "a", 39)(8, "span", 40);
    \u0275\u0275text(9, "play_circle");
    \u0275\u0275elementEnd();
    \u0275\u0275text(10, " Start Testing ");
    \u0275\u0275elementEnd()();
  }
}
function CoverageComponent_ng_container_26_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, CoverageComponent_ng_container_26_div_1_Template, 9, 2, "div", 21)(2, CoverageComponent_ng_container_26_ng_template_2_Template, 11, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const emptyTpl_r5 = \u0275\u0275reference(3);
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.techniques.length > 0)("ngIfElse", emptyTpl_r5);
  }
}
var ATT_CK_TACTICS = [
  "initial-access",
  "execution",
  "persistence",
  "privilege-escalation",
  "defense-evasion",
  "credential-access",
  "discovery",
  "lateral-movement",
  "collection",
  "exfiltration",
  "command-and-control",
  "impact"
];
var TACTIC_LABELS = {
  "initial-access": "Initial Access",
  "execution": "Execution",
  "persistence": "Persistence",
  "privilege-escalation": "Priv Esc",
  "defense-evasion": "Defense Evasion",
  "credential-access": "Credential Access",
  "discovery": "Discovery",
  "lateral-movement": "Lateral Movement",
  "collection": "Collection",
  "exfiltration": "Exfiltration",
  "command-and-control": "C2",
  "impact": "Impact"
};
var CoverageComponent = class _CoverageComponent {
  constructor() {
    this.kpisService = inject(KpisService);
    this.tactics = ATT_CK_TACTICS;
    this.tacticLabels = TACTIC_LABELS;
    this.matrix = /* @__PURE__ */ new Map();
    this.techniques = [];
    this.loading = true;
    this.error = "";
    this.hoveredCell = null;
    this.totalTechniques = 0;
    this.testedTechniques = 0;
    this.wellDetectedTechniques = 0;
  }
  ngOnInit() {
    forkJoin({
      techniques: this.kpisService.getTechniqueKpis().pipe(catchError(() => of([])))
    }).subscribe(({ techniques }) => {
      this.buildMatrix(techniques);
      this.loading = false;
    });
  }
  buildMatrix(kpis) {
    const techniqueSet = /* @__PURE__ */ new Set();
    kpis.forEach((kpi) => {
      techniqueSet.add(kpi.technique_id);
      if (!this.matrix.has(kpi.technique_id)) {
        this.matrix.set(kpi.technique_id, /* @__PURE__ */ new Map());
      }
      const tactic = kpi.tactic?.toLowerCase().replace(/\s+/g, "-") || "unknown";
      const rate = kpi.total_runs ? kpi.successful_runs / kpi.total_runs * 100 : 0;
      this.matrix.get(kpi.technique_id).set(tactic, {
        techniqueId: kpi.technique_id,
        tactic,
        rate,
        totalRuns: kpi.total_runs
      });
    });
    this.techniques = [...techniqueSet].sort();
    this.totalTechniques = this.techniques.length;
    this.testedTechniques = kpis.filter((k) => k.total_runs > 0).length;
    this.wellDetectedTechniques = kpis.filter((k) => k.total_runs > 0 && k.successful_runs / k.total_runs >= 0.8).length;
  }
  getCell(techniqueId, tactic) {
    return this.matrix.get(techniqueId)?.get(tactic) ?? null;
  }
  getCellClass(cell) {
    if (!cell || cell.totalRuns === 0)
      return "bg-gray-700 text-gray-500 cursor-default";
    if (cell.rate === null)
      return "bg-gray-700 text-gray-500";
    if (cell.rate >= 80)
      return "bg-green-900 text-green-300 cursor-pointer hover:bg-green-800";
    if (cell.rate >= 50)
      return "bg-amber-900 text-amber-300 cursor-pointer hover:bg-amber-800";
    return "bg-red-900 text-red-300 cursor-pointer hover:bg-red-800";
  }
  getCellLabel(cell) {
    if (!cell || cell.totalRuns === 0)
      return "";
    return cell.rate !== null ? Math.round(cell.rate) + "%" : "?";
  }
  hasCoverageInRow(techniqueId) {
    const row = this.matrix.get(techniqueId);
    if (!row)
      return false;
    return [...row.values()].some((c) => c.totalRuns > 0);
  }
  static {
    this.\u0275fac = function CoverageComponent_Factory(t) {
      return new (t || _CoverageComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _CoverageComponent, selectors: [["app-coverage"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 27, vars: 3, consts: [["emptyTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], [1, "flex", "items-center", "gap-6", "text-sm"], [1, "flex", "items-center", "gap-2"], [1, "w-4", "h-4", "bg-green-900", "border", "border-green-600", "rounded"], [1, "text-gray-400"], [1, "w-4", "h-4", "bg-amber-900", "border", "border-amber-600", "rounded"], [1, "w-4", "h-4", "bg-red-900", "border", "border-red-600", "rounded"], [1, "w-4", "h-4", "bg-gray-700", "border", "border-gray-600", "rounded"], ["class", "grid grid-cols-3 gap-4", 4, "ngIf"], ["class", "flex items-center justify-center h-32 text-gray-400", 4, "ngIf"], [4, "ngIf"], [1, "grid", "grid-cols-3", "gap-4"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-4", "text-center"], [1, "text-2xl", "font-bold", "text-blue-400"], [1, "text-2xl", "font-bold", "text-green-400"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"], ["class", "overflow-auto", 4, "ngIf", "ngIfElse"], [1, "overflow-auto"], [1, "text-xs", "border-collapse", "w-full", 2, "min-width", "900px"], [1, "text-left", "text-gray-400", "font-medium", "py-2", "pr-4", "sticky", "left-0", "bg-gray-900", "z-10", "min-w-24"], ["class", "text-center text-gray-400 font-medium py-2 px-1", "style", "min-width: 80px;", 4, "ngFor", "ngForOf"], ["class", "border-t border-gray-800", 4, "ngFor", "ngForOf"], [1, "text-center", "text-gray-400", "font-medium", "py-2", "px-1", 2, "min-width", "80px"], [1, "writing-vertical"], [1, "border-t", "border-gray-800"], [1, "pr-4", "py-1", "sticky", "left-0", "bg-gray-900", "z-10"], [1, "font-mono", "text-orange-300"], ["class", "px-0.5 py-0.5 text-center", 4, "ngFor", "ngForOf"], [1, "px-0.5", "py-0.5", "text-center"], [1, "w-full", "h-7", "rounded", "text-xs", "flex", "items-center", "justify-center", "font-medium", "transition-colors", 3, "title"], [1, "text-center", "py-16", "text-gray-500"], [1, "material-icons", "text-5xl", "block", "mb-3"], [1, "text-lg", "mb-1"], [1, "text-sm"], ["routerLink", "/runs", 1, "mt-4", "inline-flex", "items-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "text-white", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", "transition-colors"], [1, "material-icons", "text-sm"]], template: function CoverageComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 1)(1, "div", 2)(2, "div")(3, "h1", 3);
        \u0275\u0275text(4, "ATT&CK Coverage Matrix");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 4);
        \u0275\u0275text(6, "Detection coverage by MITRE ATT&CK tactics and techniques");
        \u0275\u0275elementEnd()()();
        \u0275\u0275elementStart(7, "div", 5)(8, "div", 6);
        \u0275\u0275element(9, "div", 7);
        \u0275\u0275elementStart(10, "span", 8);
        \u0275\u0275text(11, "\u226580% Detected");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(12, "div", 6);
        \u0275\u0275element(13, "div", 9);
        \u0275\u0275elementStart(14, "span", 8);
        \u0275\u0275text(15, "50\u201379% Partial");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(16, "div", 6);
        \u0275\u0275element(17, "div", 10);
        \u0275\u0275elementStart(18, "span", 8);
        \u0275\u0275text(19, "<50% Missed");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(20, "div", 6);
        \u0275\u0275element(21, "div", 11);
        \u0275\u0275elementStart(22, "span", 8);
        \u0275\u0275text(23, "Untested");
        \u0275\u0275elementEnd()()();
        \u0275\u0275template(24, CoverageComponent_div_24_Template, 16, 3, "div", 12)(25, CoverageComponent_div_25_Template, 4, 0, "div", 13)(26, CoverageComponent_ng_container_26_Template, 4, 2, "ng-container", 14);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        \u0275\u0275advance(24);
        \u0275\u0275property("ngIf", !ctx.loading);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.loading);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", !ctx.loading);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, RouterModule, RouterLink], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(CoverageComponent, { className: "CoverageComponent", filePath: "src\\app\\pages\\coverage\\coverage.component.ts", lineNumber: 52 });
})();
export {
  CoverageComponent
};
//# sourceMappingURL=chunk-JANH7P6A.js.map
