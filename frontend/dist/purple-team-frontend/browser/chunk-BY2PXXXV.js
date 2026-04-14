import {
  KpisService
} from "./chunk-EPIXWX6S.js";
import {
  RunsService
} from "./chunk-AXRBNYFQ.js";
import {
  TargetsService
} from "./chunk-3YFA6EHO.js";
import {
  RulesService
} from "./chunk-VWNOTYHH.js";
import {
  FormsModule,
  NgControlStatus,
  NgModel,
  NgSelectOption,
  SelectControlValueAccessor,
  ɵNgSelectMultipleOption
} from "./chunk-QM7NEOAD.js";
import "./chunk-FSMHVVV4.js";
import {
  ActivatedRoute,
  AsyncPipe,
  CommonModule,
  DecimalPipe,
  NgForOf,
  NgIf,
  RouterLink,
  RouterModule,
  catchError,
  inject,
  map,
  of,
  ɵsetClassDebugInfo,
  ɵɵStandaloneFeature,
  ɵɵadvance,
  ɵɵclassMap,
  ɵɵclassProp,
  ɵɵdefineComponent,
  ɵɵelement,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵpipeBind2,
  ɵɵproperty,
  ɵɵreference,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵstyleProp,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1,
  ɵɵtextInterpolate2,
  ɵɵtwoWayBindingSet,
  ɵɵtwoWayListener,
  ɵɵtwoWayProperty
} from "./chunk-2ETGY2NS.js";

// src/app/pages/rules/rule-detail/rule-detail.component.ts
function RuleDetailComponent_ng_container_7_ng_container_1_span_15_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 30);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const rule_r2 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(rule_r2.platform);
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_span_16_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 31);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const rule_r2 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(rule_r2.mapped_technique);
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_span_20_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 32);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const group_r3 = ctx.$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(group_r3);
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_ng_container_21_div_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 10)(1, "h3", 24);
    \u0275\u0275text(2, "Performance KPIs");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "div", 34)(4, "div", 35)(5, "div", 36);
    \u0275\u0275text(6);
    \u0275\u0275pipe(7, "number");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(8, "div", 37);
    \u0275\u0275text(9, "Detection Rate");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(10, "div", 35)(11, "div", 38);
    \u0275\u0275text(12);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "div", 37);
    \u0275\u0275text(14, "Total Runs");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(15, "div", 35)(16, "div", 39);
    \u0275\u0275text(17);
    \u0275\u0275pipe(18, "number");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(19, "div", 37);
    \u0275\u0275text(20, "Avg Delay");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(21, "div", 35)(22, "div", 40);
    \u0275\u0275text(23);
    \u0275\u0275pipe(24, "number");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(25, "div", 37);
    \u0275\u0275text(26, "Noise Score");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(27, "div", 41)(28, "div", 42)(29, "span", 43);
    \u0275\u0275text(30, "Detected");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(31, "div", 44)(32, "div", 45);
    \u0275\u0275element(33, "div", 46);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(34, "span", 47);
    \u0275\u0275text(35);
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(36, "div", 42)(37, "span", 43);
    \u0275\u0275text(38, "Partial");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(39, "div", 44)(40, "div", 45);
    \u0275\u0275element(41, "div", 48);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(42, "span", 49);
    \u0275\u0275text(43);
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(44, "div", 42)(45, "span", 43);
    \u0275\u0275text(46, "Missed");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(47, "div", 44)(48, "div", 45);
    \u0275\u0275element(49, "div", 50);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(50, "span", 51);
    \u0275\u0275text(51);
    \u0275\u0275elementEnd()()()()();
  }
  if (rf & 2) {
    const kpi_r4 = \u0275\u0275nextContext().ngIf;
    const ctx_r4 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(5);
    \u0275\u0275classMap(ctx_r4.getDetectionRate(kpi_r4) >= 80 ? "text-green-400" : ctx_r4.getDetectionRate(kpi_r4) >= 50 ? "text-amber-400" : "text-red-400");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", \u0275\u0275pipeBind2(7, 15, ctx_r4.getDetectionRate(kpi_r4), "1.0-1"), "% ");
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(kpi_r4.total_runs);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate1("", \u0275\u0275pipeBind2(18, 18, kpi_r4.avg_detection_delay, "1.0-1"), "s");
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind2(24, 21, kpi_r4.noise_score, "1.0-2"));
    \u0275\u0275advance(10);
    \u0275\u0275styleProp("width", kpi_r4.detected_runs / (kpi_r4.total_runs || 1) * 100, "%");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(kpi_r4.detected_runs);
    \u0275\u0275advance(6);
    \u0275\u0275styleProp("width", kpi_r4.partial_runs / (kpi_r4.total_runs || 1) * 100, "%");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(kpi_r4.partial_runs);
    \u0275\u0275advance(6);
    \u0275\u0275styleProp("width", kpi_r4.missed_runs / (kpi_r4.total_runs || 1) * 100, "%");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(kpi_r4.missed_runs);
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_ng_container_21_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, RuleDetailComponent_ng_container_7_ng_container_1_ng_container_21_div_1_Template, 52, 24, "div", 33);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const kpi_r4 = ctx.ngIf;
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", kpi_r4);
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_div_27_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 52);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r4 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r4.launchResult, " ");
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_div_28_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 53);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r4 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r4.launchError, " ");
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_ng_container_29_option_6_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 56);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const t_r7 = ctx.$implicit;
    \u0275\u0275property("ngValue", t_r7.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate2("", t_r7.name, " (", t_r7.platform, ")");
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_ng_container_29_Template(rf, ctx) {
  if (rf & 1) {
    const _r6 = \u0275\u0275getCurrentView();
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "label", 54);
    \u0275\u0275text(2, "Select Target");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "select", 55);
    \u0275\u0275twoWayListener("ngModelChange", function RuleDetailComponent_ng_container_7_ng_container_1_ng_container_29_Template_select_ngModelChange_3_listener($event) {
      \u0275\u0275restoreView(_r6);
      const ctx_r4 = \u0275\u0275nextContext(3);
      \u0275\u0275twoWayBindingSet(ctx_r4.selectedTargetId, $event) || (ctx_r4.selectedTargetId = $event);
      return \u0275\u0275resetView($event);
    });
    \u0275\u0275elementStart(4, "option", 56);
    \u0275\u0275text(5, "-- Choose target --");
    \u0275\u0275elementEnd();
    \u0275\u0275template(6, RuleDetailComponent_ng_container_7_ng_container_1_ng_container_29_option_6_Template, 2, 3, "option", 57);
    \u0275\u0275elementEnd();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const targets_r8 = ctx.ngIf;
    const ctx_r4 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(3);
    \u0275\u0275twoWayProperty("ngModel", ctx_r4.selectedTargetId);
    \u0275\u0275advance();
    \u0275\u0275property("ngValue", null);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", targets_r8);
  }
}
function RuleDetailComponent_ng_container_7_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r1 = \u0275\u0275getCurrentView();
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 8)(2, "div", 9)(3, "div", 10)(4, "div", 11)(5, "div")(6, "span", 12);
    \u0275\u0275text(7);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(8, "h2", 13);
    \u0275\u0275text(9);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(10, "span", 14);
    \u0275\u0275text(11);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(12, "p", 15);
    \u0275\u0275text(13);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(14, "div", 16);
    \u0275\u0275template(15, RuleDetailComponent_ng_container_7_ng_container_1_span_15_Template, 2, 1, "span", 17)(16, RuleDetailComponent_ng_container_7_ng_container_1_span_16_Template, 2, 1, "span", 18);
    \u0275\u0275elementStart(17, "span", 19);
    \u0275\u0275text(18);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(19, "div", 20);
    \u0275\u0275template(20, RuleDetailComponent_ng_container_7_ng_container_1_span_20_Template, 2, 1, "span", 21);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(21, RuleDetailComponent_ng_container_7_ng_container_1_ng_container_21_Template, 2, 1, "ng-container", 22);
    \u0275\u0275pipe(22, "async");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(23, "div", 23)(24, "div", 10)(25, "h3", 24);
    \u0275\u0275text(26, "Launch Test Run");
    \u0275\u0275elementEnd();
    \u0275\u0275template(27, RuleDetailComponent_ng_container_7_ng_container_1_div_27_Template, 2, 1, "div", 25)(28, RuleDetailComponent_ng_container_7_ng_container_1_div_28_Template, 2, 1, "div", 26)(29, RuleDetailComponent_ng_container_7_ng_container_1_ng_container_29_Template, 7, 3, "ng-container", 22);
    \u0275\u0275pipe(30, "async");
    \u0275\u0275elementStart(31, "button", 27);
    \u0275\u0275listener("click", function RuleDetailComponent_ng_container_7_ng_container_1_Template_button_click_31_listener() {
      \u0275\u0275restoreView(_r1);
      const ctx_r4 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r4.launchRun());
    });
    \u0275\u0275elementStart(32, "span", 28);
    \u0275\u0275text(33);
    \u0275\u0275elementEnd();
    \u0275\u0275text(34);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(35, "a", 29);
    \u0275\u0275text(36, " View All Runs ");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const rule_r2 = \u0275\u0275nextContext().ngIf;
    const ctx_r4 = \u0275\u0275nextContext();
    \u0275\u0275advance(7);
    \u0275\u0275textInterpolate1("Rule ID: ", rule_r2.wazuh_rule_id, "");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(rule_r2.title);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r4.getLevelBadgeColor(rule_r2.level));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" L", rule_r2.level, " ");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(rule_r2.description);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", rule_r2.platform);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", rule_r2.mapped_technique);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r4.getTestabilityBadge(rule_r2.testability_status));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", rule_r2.testability_status, " ");
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", rule_r2.groups);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(22, 21, ctx_r4.kpi$));
    \u0275\u0275advance(6);
    \u0275\u0275property("ngIf", ctx_r4.launchResult);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r4.launchError);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(30, 23, ctx_r4.targets$));
    \u0275\u0275advance(2);
    \u0275\u0275property("disabled", !ctx_r4.selectedTargetId || ctx_r4.launching);
    \u0275\u0275advance();
    \u0275\u0275classProp("animate-spin", ctx_r4.launching);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r4.launching ? "refresh" : "play_circle");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r4.launching ? "Launching..." : "Test Rule", " ");
  }
}
function RuleDetailComponent_ng_container_7_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, RuleDetailComponent_ng_container_7_ng_container_1_Template, 37, 25, "ng-container", 7);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const rule_r2 = ctx.ngIf;
    \u0275\u0275nextContext();
    const notFoundTpl_r9 = \u0275\u0275reference(12);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", rule_r2)("ngIfElse", notFoundTpl_r9);
  }
}
function RuleDetailComponent_ng_template_9_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 58)(1, "span", 59);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, "Loading... ");
    \u0275\u0275elementEnd();
  }
}
function RuleDetailComponent_ng_template_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 60);
    \u0275\u0275text(1, "Rule not found.");
    \u0275\u0275elementEnd();
  }
}
var RuleDetailComponent = class _RuleDetailComponent {
  constructor() {
    this.rulesService = inject(RulesService);
    this.kpisService = inject(KpisService);
    this.targetsService = inject(TargetsService);
    this.runsService = inject(RunsService);
    this.route = inject(ActivatedRoute);
    this.selectedTargetId = null;
    this.launching = false;
    this.launchResult = "";
    this.launchError = "";
    this.ruleId = 0;
  }
  ngOnInit() {
    this.ruleId = Number(this.route.snapshot.paramMap.get("id"));
    this.rule$ = this.rulesService.getById(this.ruleId).pipe(catchError(() => of(null)));
    this.kpi$ = this.kpisService.getRuleKpis().pipe(map((kpis) => kpis.find((k) => k.rule_id === this.ruleId) ?? null), catchError(() => of(null)));
    this.targets$ = this.targetsService.getAll().pipe(catchError(() => of([])));
  }
  launchRun() {
    if (!this.selectedTargetId)
      return;
    this.launching = true;
    this.launchError = "";
    this.launchResult = "";
    this.runsService.runRule(this.ruleId, this.selectedTargetId).subscribe({
      next: (run) => {
        this.launchResult = `Run #${run.id} started (${run.status})`;
        this.launching = false;
      },
      error: (e) => {
        this.launchError = e?.error?.detail || "Failed to launch run";
        this.launching = false;
      }
    });
  }
  getDetectionRate(kpi) {
    if (!kpi.total_runs)
      return 0;
    return kpi.detected_runs / kpi.total_runs * 100;
  }
  getLevelBadgeColor(level) {
    if (level >= 12)
      return "bg-red-900 text-red-300";
    if (level >= 8)
      return "bg-orange-900 text-orange-300";
    if (level >= 4)
      return "bg-amber-900 text-amber-300";
    return "bg-gray-700 text-gray-300";
  }
  getTestabilityBadge(status) {
    const map2 = {
      automatable: "bg-green-900 text-green-300",
      requires_specific_environment: "bg-amber-900 text-amber-300",
      not_recommended: "bg-red-900 text-red-300",
      unknown: "bg-gray-700 text-gray-400"
    };
    return map2[status] ?? "bg-gray-700 text-gray-400";
  }
  static {
    this.\u0275fac = function RuleDetailComponent_Factory(t) {
      return new (t || _RuleDetailComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _RuleDetailComponent, selectors: [["app-rule-detail"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 13, vars: 4, consts: [["loadingTpl", ""], ["notFoundTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "gap-3"], ["routerLink", "/rules", 1, "text-gray-400", "hover:text-white", "transition-colors"], [1, "material-icons"], [1, "text-2xl", "font-bold", "text-white"], [4, "ngIf", "ngIfElse"], [1, "grid", "grid-cols-1", "lg:grid-cols-3", "gap-6"], [1, "lg:col-span-2", "space-y-4"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5"], [1, "flex", "items-start", "justify-between", "mb-3"], [1, "text-gray-500", "text-xs", "font-mono"], [1, "text-white", "text-xl", "font-bold", "mt-1"], [1, "text-sm", "px-3", "py-1", "rounded-full", "font-bold"], [1, "text-gray-300", "text-sm"], [1, "flex", "flex-wrap", "gap-2", "mt-4"], ["class", "bg-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-full capitalize", 4, "ngIf"], ["class", "bg-orange-900 text-orange-300 text-xs px-2.5 py-1 rounded-full font-mono", 4, "ngIf"], [1, "text-xs", "px-2.5", "py-1", "rounded-full", "capitalize"], [1, "mt-3", "flex", "flex-wrap", "gap-1.5"], ["class", "bg-gray-700 text-gray-400 text-xs px-2 py-0.5 rounded", 4, "ngFor", "ngForOf"], [4, "ngIf"], [1, "space-y-4"], [1, "text-white", "font-semibold", "mb-4"], ["class", "mb-3 bg-green-900 bg-opacity-30 border border-green-700 rounded p-3 text-green-300 text-sm", 4, "ngIf"], ["class", "mb-3 bg-red-900 bg-opacity-30 border border-red-700 rounded p-3 text-red-300 text-sm", 4, "ngIf"], [1, "w-full", "flex", "items-center", "justify-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "disabled:opacity-50", "disabled:cursor-not-allowed", "text-white", "py-2.5", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "click", "disabled"], [1, "material-icons", "text-sm"], ["routerLink", "/runs", 1, "block", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "p-4", "hover:border-purple-500", "transition-colors", "text-center", "text-purple-400", "text-sm"], [1, "bg-gray-700", "text-gray-300", "text-xs", "px-2.5", "py-1", "rounded-full", "capitalize"], [1, "bg-orange-900", "text-orange-300", "text-xs", "px-2.5", "py-1", "rounded-full", "font-mono"], [1, "bg-gray-700", "text-gray-400", "text-xs", "px-2", "py-0.5", "rounded"], ["class", "bg-gray-800 rounded-lg border border-gray-700 p-5", 4, "ngIf"], [1, "grid", "grid-cols-2", "md:grid-cols-4", "gap-4", "mb-4"], [1, "text-center"], [1, "text-2xl", "font-bold"], [1, "text-gray-400", "text-xs", "mt-1"], [1, "text-white", "text-2xl", "font-bold"], [1, "text-amber-400", "text-2xl", "font-bold"], [1, "text-gray-300", "text-2xl", "font-bold"], [1, "space-y-2"], [1, "flex", "justify-between", "items-center", "text-sm"], [1, "text-gray-400"], [1, "flex", "items-center", "gap-2"], [1, "w-32", "bg-gray-700", "rounded-full", "h-1.5"], [1, "bg-green-500", "h-1.5", "rounded-full"], [1, "text-green-400", "text-xs", "w-6", "text-right"], [1, "bg-amber-500", "h-1.5", "rounded-full"], [1, "text-amber-400", "text-xs", "w-6", "text-right"], [1, "bg-red-500", "h-1.5", "rounded-full"], [1, "text-red-400", "text-xs", "w-6", "text-right"], [1, "mb-3", "bg-green-900", "bg-opacity-30", "border", "border-green-700", "rounded", "p-3", "text-green-300", "text-sm"], [1, "mb-3", "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded", "p-3", "text-red-300", "text-sm"], [1, "block", "text-gray-400", "text-sm", "mb-1.5"], [1, "w-full", "bg-gray-700", "border", "border-gray-600", "rounded-lg", "px-3", "py-2", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm", "mb-4", 3, "ngModelChange", "ngModel"], [3, "ngValue"], [3, "ngValue", 4, "ngFor", "ngForOf"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"], [1, "text-center", "py-12", "text-gray-500"]], template: function RuleDetailComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 2)(1, "div", 3)(2, "a", 4)(3, "span", 5);
        \u0275\u0275text(4, "arrow_back");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(5, "h1", 6);
        \u0275\u0275text(6, "Rule Detail");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(7, RuleDetailComponent_ng_container_7_Template, 2, 2, "ng-container", 7);
        \u0275\u0275pipe(8, "async");
        \u0275\u0275template(9, RuleDetailComponent_ng_template_9_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor)(11, RuleDetailComponent_ng_template_11_Template, 2, 0, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r10 = \u0275\u0275reference(10);
        \u0275\u0275advance(7);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(8, 2, ctx.rule$))("ngIfElse", loadingTpl_r10);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, DecimalPipe, RouterModule, RouterLink, FormsModule, NgSelectOption, \u0275NgSelectMultipleOption, SelectControlValueAccessor, NgControlStatus, NgModel], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(RuleDetailComponent, { className: "RuleDetailComponent", filePath: "src\\app\\pages\\rules\\rule-detail\\rule-detail.component.ts", lineNumber: 21 });
})();
export {
  RuleDetailComponent
};
//# sourceMappingURL=chunk-BY2PXXXV.js.map
