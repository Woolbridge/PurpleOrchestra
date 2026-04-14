import {
  StatusBadgeComponent
} from "./chunk-V62UJTZP.js";
import {
  KpisService
} from "./chunk-EPIXWX6S.js";
import {
  RunsService
} from "./chunk-AXRBNYFQ.js";
import "./chunk-FSMHVVV4.js";
import {
  AsyncPipe,
  CommonModule,
  DatePipe,
  DecimalPipe,
  NgClass,
  NgForOf,
  NgIf,
  RouterLink,
  RouterModule,
  SlicePipe,
  catchError,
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
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵpipeBind2,
  ɵɵpipeBind3,
  ɵɵproperty,
  ɵɵreference,
  ɵɵstyleProp,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1
} from "./chunk-2ETGY2NS.js";

// src/app/shared/components/kpi-card/kpi-card.component.ts
function KpiCardComponent_span_9_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 8);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.suffix);
  }
}
function KpiCardComponent_div_10_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 9);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.subtitle);
  }
}
var KpiCardComponent = class _KpiCardComponent {
  constructor() {
    this.label = "";
    this.value = 0;
    this.suffix = "";
    this.icon = "analytics";
    this.subtitle = "";
    this.threshold = false;
  }
  get displayValue() {
    if (typeof this.value === "number" && this.suffix === "%") {
      return this.value.toFixed(1);
    }
    return String(this.value);
  }
  get valueColorClass() {
    if (!this.threshold || typeof this.value !== "number") {
      return "text-white";
    }
    if (this.value >= 80)
      return "text-green-400";
    if (this.value >= 50)
      return "text-amber-400";
    return "text-red-400";
  }
  static {
    this.\u0275fac = function KpiCardComponent_Factory(t) {
      return new (t || _KpiCardComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _KpiCardComponent, selectors: [["app-kpi-card"]], inputs: { label: "label", value: "value", suffix: "suffix", icon: "icon", subtitle: "subtitle", threshold: "threshold" }, standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 11, vars: 6, consts: [[1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5", "flex", "flex-col", "gap-2"], [1, "flex", "items-center", "justify-between"], [1, "text-gray-400", "text-sm", "font-medium"], [1, "material-icons", "text-gray-500", "text-xl"], [1, "flex", "items-end", "gap-2"], [1, "text-3xl", "font-bold", 3, "ngClass"], ["class", "text-gray-400 text-sm mb-1", 4, "ngIf"], ["class", "text-gray-500 text-xs", 4, "ngIf"], [1, "text-gray-400", "text-sm", "mb-1"], [1, "text-gray-500", "text-xs"]], template: function KpiCardComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 0)(1, "div", 1)(2, "span", 2);
        \u0275\u0275text(3);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(4, "span", 3);
        \u0275\u0275text(5);
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(6, "div", 4)(7, "span", 5);
        \u0275\u0275text(8);
        \u0275\u0275elementEnd();
        \u0275\u0275template(9, KpiCardComponent_span_9_Template, 2, 1, "span", 6);
        \u0275\u0275elementEnd();
        \u0275\u0275template(10, KpiCardComponent_div_10_Template, 2, 1, "div", 7);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        \u0275\u0275advance(3);
        \u0275\u0275textInterpolate(ctx.label);
        \u0275\u0275advance(2);
        \u0275\u0275textInterpolate(ctx.icon);
        \u0275\u0275advance(2);
        \u0275\u0275property("ngClass", ctx.valueColorClass);
        \u0275\u0275advance();
        \u0275\u0275textInterpolate1(" ", ctx.displayValue, " ");
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.suffix);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.subtitle);
      }
    }, dependencies: [CommonModule, NgClass, NgIf], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(KpiCardComponent, { className: "KpiCardComponent", filePath: "src\\app\\shared\\components\\kpi-card\\kpi-card.component.ts", lineNumber: 24 });
})();

// src/app/pages/dashboard/dashboard.component.ts
function DashboardComponent_ng_container_11_ng_container_1_div_13_div_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 31)(1, "div", 32)(2, "span", 33);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(4, "span", 34);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(6, "div", 32)(7, "span", 35);
    \u0275\u0275text(8);
    \u0275\u0275pipe(9, "date");
    \u0275\u0275elementEnd();
    \u0275\u0275element(10, "app-status-badge", 36);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const run_r1 = ctx.$implicit;
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1("#", run_r1.id, "");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(run_r1.mode);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind2(9, 4, run_r1.started_at, "short"));
    \u0275\u0275advance(2);
    \u0275\u0275property("status", run_r1.status);
  }
}
function DashboardComponent_ng_container_11_ng_container_1_div_13_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 29);
    \u0275\u0275template(1, DashboardComponent_ng_container_11_ng_container_1_div_13_div_1_Template, 11, 7, "div", 30);
    \u0275\u0275pipe(2, "slice");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const overview_r2 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance();
    \u0275\u0275property("ngForOf", \u0275\u0275pipeBind3(2, 1, overview_r2.recent_runs, 0, 8));
  }
}
function DashboardComponent_ng_container_11_ng_container_1_ng_template_14_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "p", 37);
    \u0275\u0275text(1, "No runs yet");
    \u0275\u0275elementEnd();
  }
}
function DashboardComponent_ng_container_11_ng_container_1_div_22_div_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 40)(1, "div", 41)(2, "span", 42);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(4, "span", 43);
    \u0275\u0275text(5);
    \u0275\u0275pipe(6, "number");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(7, "div", 44);
    \u0275\u0275element(8, "div", 45);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const rule_r3 = ctx.$implicit;
    const ctx_r3 = \u0275\u0275nextContext(4);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(rule_r3.rule_title || "Rule #" + rule_r3.rule_id);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r3.getRuleDetectionRate(rule_r3) >= 50 ? "text-amber-400" : "text-red-400");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", \u0275\u0275pipeBind2(6, 8, ctx_r3.getRuleDetectionRate(rule_r3), "1.0-0"), "% ");
    \u0275\u0275advance(3);
    \u0275\u0275classMap(ctx_r3.getRuleBarColor(ctx_r3.getRuleDetectionRate(rule_r3)));
    \u0275\u0275styleProp("width", ctx_r3.getRuleDetectionRate(rule_r3), "%");
  }
}
function DashboardComponent_ng_container_11_ng_container_1_div_22_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 38);
    \u0275\u0275template(1, DashboardComponent_ng_container_11_ng_container_1_div_22_div_1_Template, 9, 11, "div", 39);
    \u0275\u0275pipe(2, "slice");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const overview_r2 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance();
    \u0275\u0275property("ngForOf", \u0275\u0275pipeBind3(2, 1, overview_r2.weakest_rules, 0, 6));
  }
}
function DashboardComponent_ng_container_11_ng_container_1_ng_template_23_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "p", 37);
    \u0275\u0275text(1, "No rule KPI data yet");
    \u0275\u0275elementEnd();
  }
}
function DashboardComponent_ng_container_11_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 11);
    \u0275\u0275element(2, "app-kpi-card", 12)(3, "app-kpi-card", 13)(4, "app-kpi-card", 14)(5, "app-kpi-card", 15);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(6, "div", 16)(7, "div", 17)(8, "div", 18)(9, "h2", 19);
    \u0275\u0275text(10, "Recent Runs");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(11, "a", 20);
    \u0275\u0275text(12, "View all");
    \u0275\u0275elementEnd()();
    \u0275\u0275template(13, DashboardComponent_ng_container_11_ng_container_1_div_13_Template, 3, 5, "div", 21)(14, DashboardComponent_ng_container_11_ng_container_1_ng_template_14_Template, 2, 0, "ng-template", null, 2, \u0275\u0275templateRefExtractor);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(16, "div", 17)(17, "div", 18)(18, "h2", 19);
    \u0275\u0275text(19, "Weakest Rules");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(20, "a", 22);
    \u0275\u0275text(21, "Details");
    \u0275\u0275elementEnd()();
    \u0275\u0275template(22, DashboardComponent_ng_container_11_ng_container_1_div_22_Template, 3, 5, "div", 23)(23, DashboardComponent_ng_container_11_ng_container_1_ng_template_23_Template, 2, 0, "ng-template", null, 3, \u0275\u0275templateRefExtractor);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(25, "div", 24)(26, "div", 25)(27, "div", 26);
    \u0275\u0275text(28);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(29, "div", 7);
    \u0275\u0275text(30, "Detected");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(31, "div", 25)(32, "div", 27);
    \u0275\u0275text(33);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(34, "div", 7);
    \u0275\u0275text(35, "Partial");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(36, "div", 25)(37, "div", 28);
    \u0275\u0275text(38);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(39, "div", 7);
    \u0275\u0275text(40, "Missed");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    let tmp_7_0;
    let tmp_9_0;
    let tmp_10_0;
    const noRuns_r5 = \u0275\u0275reference(15);
    const noWeakRules_r6 = \u0275\u0275reference(24);
    const overview_r2 = \u0275\u0275nextContext().ngIf;
    const ctx_r3 = \u0275\u0275nextContext();
    \u0275\u0275advance(2);
    \u0275\u0275property("value", (tmp_7_0 = overview_r2.detection_rate) !== null && tmp_7_0 !== void 0 ? tmp_7_0 : ctx_r3.getDetectionRate(overview_r2))("threshold", true);
    \u0275\u0275advance();
    \u0275\u0275property("value", (tmp_9_0 = overview_r2.miss_rate) !== null && tmp_9_0 !== void 0 ? tmp_9_0 : ctx_r3.getMissRate(overview_r2));
    \u0275\u0275advance();
    \u0275\u0275property("value", (tmp_10_0 = overview_r2.technique_coverage) !== null && tmp_10_0 !== void 0 ? tmp_10_0 : 0)("threshold", true);
    \u0275\u0275advance();
    \u0275\u0275property("value", overview_r2.total_runs);
    \u0275\u0275advance(8);
    \u0275\u0275property("ngIf", overview_r2.recent_runs == null ? null : overview_r2.recent_runs.length)("ngIfElse", noRuns_r5);
    \u0275\u0275advance(9);
    \u0275\u0275property("ngIf", overview_r2.weakest_rules == null ? null : overview_r2.weakest_rules.length)("ngIfElse", noWeakRules_r6);
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(overview_r2.detected_runs);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(overview_r2.partial_runs);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(overview_r2.missed_runs);
  }
}
function DashboardComponent_ng_container_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, DashboardComponent_ng_container_11_ng_container_1_Template, 41, 13, "ng-container", 10);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const overview_r2 = ctx.ngIf;
    \u0275\u0275nextContext();
    const errorTpl_r7 = \u0275\u0275reference(16);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", overview_r2)("ngIfElse", errorTpl_r7);
  }
}
function DashboardComponent_ng_template_13_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 46)(1, "div", 47)(2, "span", 48);
    \u0275\u0275text(3, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(4, " Loading dashboard data... ");
    \u0275\u0275elementEnd()();
  }
}
function DashboardComponent_ng_template_15_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 49)(1, "div", 50)(2, "span", 51);
    \u0275\u0275text(3, "error");
    \u0275\u0275elementEnd();
    \u0275\u0275text(4, " Failed to load dashboard data. Make sure the backend is running at localhost:8000. ");
    \u0275\u0275elementEnd()();
  }
}
var DashboardComponent = class _DashboardComponent {
  constructor() {
    this.kpisService = inject(KpisService);
    this.runsService = inject(RunsService);
  }
  ngOnInit() {
    this.overview$ = this.kpisService.getOverview().pipe(catchError(() => of(null)));
    this.recentRuns$ = this.runsService.getAll().pipe(catchError(() => of([])));
  }
  getDetectionRate(overview) {
    if (!overview.total_runs)
      return 0;
    return overview.detected_runs / overview.total_runs * 100;
  }
  getMissRate(overview) {
    if (!overview.total_runs)
      return 0;
    return overview.missed_runs / overview.total_runs * 100;
  }
  getRuleDetectionRate(rule) {
    if (!rule.total_runs)
      return 0;
    return rule.detected_runs / rule.total_runs * 100;
  }
  getRuleBarColor(rate) {
    if (rate >= 80)
      return "bg-green-500";
    if (rate >= 50)
      return "bg-amber-500";
    return "bg-red-500";
  }
  static {
    this.\u0275fac = function DashboardComponent_Factory(t) {
      return new (t || _DashboardComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _DashboardComponent, selectors: [["app-dashboard"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 17, vars: 4, consts: [["loadingTpl", ""], ["errorTpl", ""], ["noRuns", ""], ["noWeakRules", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], ["routerLink", "/runs", 1, "flex", "items-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "text-white", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", "transition-colors"], [1, "material-icons", "text-sm"], [4, "ngIf", "ngIfElse"], [1, "grid", "grid-cols-1", "md:grid-cols-2", "lg:grid-cols-4", "gap-4"], ["label", "Detection Rate", "suffix", "%", "icon", "check_circle", "subtitle", "Runs detected / total runs", 3, "value", "threshold"], ["label", "Miss Rate", "suffix", "%", "icon", "cancel", "subtitle", "Runs missed / total runs", 3, "value"], ["label", "Technique Coverage", "suffix", "%", "icon", "grid_view", "subtitle", "Techniques tested", 3, "value", "threshold"], ["label", "Total Runs", "icon", "play_circle", "subtitle", "All time executions", 3, "value"], [1, "grid", "grid-cols-1", "lg:grid-cols-2", "gap-6"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5"], [1, "flex", "items-center", "justify-between", "mb-4"], [1, "text-white", "font-semibold"], ["routerLink", "/runs", 1, "text-purple-400", "text-sm", "hover:text-purple-300"], ["class", "space-y-2", 4, "ngIf", "ngIfElse"], ["routerLink", "/kpis", 1, "text-purple-400", "text-sm", "hover:text-purple-300"], ["class", "space-y-3", 4, "ngIf", "ngIfElse"], [1, "grid", "grid-cols-3", "gap-4"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-4", "text-center"], [1, "text-2xl", "font-bold", "text-green-400"], [1, "text-2xl", "font-bold", "text-amber-400"], [1, "text-2xl", "font-bold", "text-red-400"], [1, "space-y-2"], ["class", "flex items-center justify-between py-2 border-b border-gray-700 last:border-0", 4, "ngFor", "ngForOf"], [1, "flex", "items-center", "justify-between", "py-2", "border-b", "border-gray-700", "last:border-0"], [1, "flex", "items-center", "gap-3"], [1, "text-gray-500", "text-xs", "font-mono"], [1, "text-gray-300", "text-sm", "capitalize"], [1, "text-gray-500", "text-xs"], [3, "status"], [1, "text-gray-500", "text-sm", "text-center", "py-4"], [1, "space-y-3"], ["class", "space-y-1", 4, "ngFor", "ngForOf"], [1, "space-y-1"], [1, "flex", "justify-between", "text-sm"], [1, "text-gray-300", "truncate", "max-w-xs"], [1, "font-medium", "ml-2"], [1, "w-full", "bg-gray-700", "rounded-full", "h-1.5"], [1, "h-1.5", "rounded-full", "transition-all"], [1, "flex", "items-center", "justify-center", "h-48"], [1, "text-gray-400", "flex", "items-center", "gap-2"], [1, "material-icons", "animate-spin"], [1, "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded-lg", "p-4", "text-red-300"], [1, "flex", "items-center", "gap-2"], [1, "material-icons"]], template: function DashboardComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 4)(1, "div", 5)(2, "div")(3, "h1", 6);
        \u0275\u0275text(4, "Dashboard");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 7);
        \u0275\u0275text(6, "AI-Orchestrated Purple Team Overview");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(7, "a", 8)(8, "span", 9);
        \u0275\u0275text(9, "play_circle");
        \u0275\u0275elementEnd();
        \u0275\u0275text(10, " View All Runs ");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(11, DashboardComponent_ng_container_11_Template, 2, 2, "ng-container", 10);
        \u0275\u0275pipe(12, "async");
        \u0275\u0275template(13, DashboardComponent_ng_template_13_Template, 5, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor)(15, DashboardComponent_ng_template_15_Template, 5, 0, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r8 = \u0275\u0275reference(14);
        \u0275\u0275advance(11);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(12, 2, ctx.overview$))("ngIfElse", loadingTpl_r8);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, SlicePipe, DecimalPipe, DatePipe, RouterModule, RouterLink, KpiCardComponent, StatusBadgeComponent], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(DashboardComponent, { className: "DashboardComponent", filePath: "src\\app\\pages\\dashboard\\dashboard.component.ts", lineNumber: 19 });
})();
export {
  DashboardComponent
};
//# sourceMappingURL=chunk-TR4WK4WU.js.map
