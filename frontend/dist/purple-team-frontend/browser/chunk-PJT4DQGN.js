import {
  ScenariosService
} from "./chunk-NOHSI3WQ.js";
import {
  RunsService
} from "./chunk-AXRBNYFQ.js";
import {
  TargetsService
} from "./chunk-3YFA6EHO.js";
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
  JsonPipe,
  NgForOf,
  NgIf,
  RouterLink,
  RouterModule,
  catchError,
  inject,
  of,
  ɵsetClassDebugInfo,
  ɵɵStandaloneFeature,
  ɵɵadvance,
  ɵɵclassMap,
  ɵɵclassProp,
  ɵɵdefineComponent,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵproperty,
  ɵɵreference,
  ɵɵresetView,
  ɵɵrestoreView,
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

// src/app/pages/scenarios/scenario-detail/scenario-detail.component.ts
function ScenarioDetailComponent_ng_container_7_ng_container_1_div_52_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 32);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r1.launchResult, " ");
  }
}
function ScenarioDetailComponent_ng_container_7_ng_container_1_div_53_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 33);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r1.launchError, " ");
  }
}
function ScenarioDetailComponent_ng_container_7_ng_container_1_ng_container_54_option_6_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 36);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const t_r4 = ctx.$implicit;
    \u0275\u0275property("ngValue", t_r4.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate2("", t_r4.name, " (", t_r4.platform, ")");
  }
}
function ScenarioDetailComponent_ng_container_7_ng_container_1_ng_container_54_Template(rf, ctx) {
  if (rf & 1) {
    const _r3 = \u0275\u0275getCurrentView();
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "label", 34);
    \u0275\u0275text(2, "Select Target");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "select", 35);
    \u0275\u0275twoWayListener("ngModelChange", function ScenarioDetailComponent_ng_container_7_ng_container_1_ng_container_54_Template_select_ngModelChange_3_listener($event) {
      \u0275\u0275restoreView(_r3);
      const ctx_r1 = \u0275\u0275nextContext(3);
      \u0275\u0275twoWayBindingSet(ctx_r1.selectedTargetId, $event) || (ctx_r1.selectedTargetId = $event);
      return \u0275\u0275resetView($event);
    });
    \u0275\u0275elementStart(4, "option", 36);
    \u0275\u0275text(5, "-- Choose target --");
    \u0275\u0275elementEnd();
    \u0275\u0275template(6, ScenarioDetailComponent_ng_container_7_ng_container_1_ng_container_54_option_6_Template, 2, 3, "option", 37);
    \u0275\u0275elementEnd();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const targets_r5 = ctx.ngIf;
    const ctx_r1 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(3);
    \u0275\u0275twoWayProperty("ngModel", ctx_r1.selectedTargetId);
    \u0275\u0275advance();
    \u0275\u0275property("ngValue", null);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", targets_r5);
  }
}
function ScenarioDetailComponent_ng_container_7_ng_container_1_Template(rf, ctx) {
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
    \u0275\u0275elementStart(14, "div", 16)(15, "span", 17);
    \u0275\u0275text(16);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(17, "span", 18);
    \u0275\u0275text(18);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(19, "span", 19);
    \u0275\u0275text(20);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(21, "span", 20);
    \u0275\u0275text(22);
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(23, "div", 21)(24, "div", 22)(25, "h3", 23);
    \u0275\u0275text(26, "Requirements");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(27, "pre", 24);
    \u0275\u0275text(28);
    \u0275\u0275pipe(29, "json");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(30, "div", 22)(31, "h3", 23);
    \u0275\u0275text(32, "Expected Detection");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(33, "pre", 24);
    \u0275\u0275text(34);
    \u0275\u0275pipe(35, "json");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(36, "div", 22)(37, "h3", 23);
    \u0275\u0275text(38, "Execution Payload");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(39, "pre", 24);
    \u0275\u0275text(40);
    \u0275\u0275pipe(41, "json");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(42, "div", 22)(43, "h3", 23);
    \u0275\u0275text(44, "Validation");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(45, "pre", 24);
    \u0275\u0275text(46);
    \u0275\u0275pipe(47, "json");
    \u0275\u0275elementEnd()()()();
    \u0275\u0275elementStart(48, "div", 25)(49, "div", 10)(50, "h3", 26);
    \u0275\u0275text(51, "Launch Run");
    \u0275\u0275elementEnd();
    \u0275\u0275template(52, ScenarioDetailComponent_ng_container_7_ng_container_1_div_52_Template, 2, 1, "div", 27)(53, ScenarioDetailComponent_ng_container_7_ng_container_1_div_53_Template, 2, 1, "div", 28)(54, ScenarioDetailComponent_ng_container_7_ng_container_1_ng_container_54_Template, 7, 3, "ng-container", 29);
    \u0275\u0275pipe(55, "async");
    \u0275\u0275elementStart(56, "button", 30);
    \u0275\u0275listener("click", function ScenarioDetailComponent_ng_container_7_ng_container_1_Template_button_click_56_listener() {
      \u0275\u0275restoreView(_r1);
      const scenario_r6 = \u0275\u0275nextContext().ngIf;
      const ctx_r1 = \u0275\u0275nextContext();
      return \u0275\u0275resetView(ctx_r1.launchRun(scenario_r6.id));
    });
    \u0275\u0275elementStart(57, "span", 31);
    \u0275\u0275text(58);
    \u0275\u0275elementEnd();
    \u0275\u0275text(59);
    \u0275\u0275elementEnd()()()();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const scenario_r6 = \u0275\u0275nextContext().ngIf;
    const ctx_r1 = \u0275\u0275nextContext();
    \u0275\u0275advance(7);
    \u0275\u0275textInterpolate(scenario_r6.scenario_code);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r6.name);
    \u0275\u0275advance();
    \u0275\u0275classMap(!scenario_r6.enabled ? "bg-gray-700 text-gray-500" : "bg-green-900 text-green-300");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", scenario_r6.enabled ? "Enabled" : "Disabled", " ");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r6.description);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(scenario_r6.technique_id);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r6.tactic);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r6.platform);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r1.getExecutorBadge(scenario_r6.executor_type));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(scenario_r6.executor_type);
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(29, 24, scenario_r6.requirements));
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(35, 26, scenario_r6.expected_detection));
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(41, 28, scenario_r6.execution_payload));
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(47, 30, scenario_r6.validation));
    \u0275\u0275advance(6);
    \u0275\u0275property("ngIf", ctx_r1.launchResult);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r1.launchError);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(55, 32, ctx_r1.targets$));
    \u0275\u0275advance(2);
    \u0275\u0275property("disabled", !ctx_r1.selectedTargetId || ctx_r1.launching);
    \u0275\u0275advance();
    \u0275\u0275classProp("animate-spin", ctx_r1.launching);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r1.launching ? "refresh" : "play_circle");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r1.launching ? "Launching..." : "Launch Run", " ");
  }
}
function ScenarioDetailComponent_ng_container_7_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, ScenarioDetailComponent_ng_container_7_ng_container_1_Template, 60, 34, "ng-container", 7);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const scenario_r6 = ctx.ngIf;
    \u0275\u0275nextContext();
    const notFoundTpl_r7 = \u0275\u0275reference(12);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", scenario_r6)("ngIfElse", notFoundTpl_r7);
  }
}
function ScenarioDetailComponent_ng_template_9_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 38)(1, "span", 39);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, "Loading... ");
    \u0275\u0275elementEnd();
  }
}
function ScenarioDetailComponent_ng_template_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 40);
    \u0275\u0275text(1, "Scenario not found.");
    \u0275\u0275elementEnd();
  }
}
var ScenarioDetailComponent = class _ScenarioDetailComponent {
  constructor() {
    this.scenariosService = inject(ScenariosService);
    this.targetsService = inject(TargetsService);
    this.runsService = inject(RunsService);
    this.route = inject(ActivatedRoute);
    this.selectedTargetId = null;
    this.launching = false;
    this.launchResult = "";
    this.launchError = "";
  }
  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get("id"));
    this.scenario$ = this.scenariosService.getById(id).pipe(catchError(() => of(null)));
    this.targets$ = this.targetsService.getAll().pipe(catchError(() => of([])));
  }
  launchRun(scenarioId) {
    if (!this.selectedTargetId)
      return;
    this.launching = true;
    this.launchError = "";
    this.launchResult = "";
    this.runsService.runScenario(scenarioId, this.selectedTargetId).subscribe({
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
  getExecutorBadge(type) {
    const map = {
      caldera: "bg-purple-900 text-purple-300",
      kali: "bg-red-900 text-red-300",
      script: "bg-cyan-900 text-cyan-300"
    };
    return map[type] ?? "bg-gray-700 text-gray-300";
  }
  static {
    this.\u0275fac = function ScenarioDetailComponent_Factory(t) {
      return new (t || _ScenarioDetailComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _ScenarioDetailComponent, selectors: [["app-scenario-detail"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 13, vars: 4, consts: [["loadingTpl", ""], ["notFoundTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "gap-3"], ["routerLink", "/scenarios", 1, "text-gray-400", "hover:text-white", "transition-colors"], [1, "material-icons"], [1, "text-2xl", "font-bold", "text-white"], [4, "ngIf", "ngIfElse"], [1, "grid", "grid-cols-1", "lg:grid-cols-3", "gap-6"], [1, "lg:col-span-2", "space-y-4"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5"], [1, "flex", "items-start", "justify-between", "mb-4"], [1, "text-gray-500", "text-xs", "font-mono"], [1, "text-white", "text-xl", "font-bold", "mt-1"], [1, "text-xs", "px-2.5", "py-1", "rounded-full"], [1, "text-gray-300", "text-sm"], [1, "flex", "flex-wrap", "gap-2", "mt-4"], [1, "bg-orange-900", "text-orange-300", "text-xs", "px-2.5", "py-1", "rounded-full", "font-mono"], [1, "bg-blue-900", "text-blue-300", "text-xs", "px-2.5", "py-1", "rounded-full", "capitalize"], [1, "bg-gray-700", "text-gray-300", "text-xs", "px-2.5", "py-1", "rounded-full", "capitalize"], [1, "text-xs", "px-2.5", "py-1", "rounded-full", "capitalize"], [1, "grid", "grid-cols-1", "md:grid-cols-2", "gap-4"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-4"], [1, "text-gray-300", "text-sm", "font-semibold", "mb-3"], [1, "text-gray-400", "text-xs", "overflow-auto", "max-h-40"], [1, "space-y-4"], [1, "text-white", "font-semibold", "mb-4"], ["class", "mb-3 bg-green-900 bg-opacity-30 border border-green-700 rounded p-3 text-green-300 text-sm", 4, "ngIf"], ["class", "mb-3 bg-red-900 bg-opacity-30 border border-red-700 rounded p-3 text-red-300 text-sm", 4, "ngIf"], [4, "ngIf"], [1, "w-full", "flex", "items-center", "justify-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "disabled:opacity-50", "disabled:cursor-not-allowed", "text-white", "py-2.5", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "click", "disabled"], [1, "material-icons", "text-sm"], [1, "mb-3", "bg-green-900", "bg-opacity-30", "border", "border-green-700", "rounded", "p-3", "text-green-300", "text-sm"], [1, "mb-3", "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded", "p-3", "text-red-300", "text-sm"], [1, "block", "text-gray-400", "text-sm", "mb-1.5"], [1, "w-full", "bg-gray-700", "border", "border-gray-600", "rounded-lg", "px-3", "py-2", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm", "mb-4", 3, "ngModelChange", "ngModel"], [3, "ngValue"], [3, "ngValue", 4, "ngFor", "ngForOf"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"], [1, "text-center", "py-12", "text-gray-500"]], template: function ScenarioDetailComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 2)(1, "div", 3)(2, "a", 4)(3, "span", 5);
        \u0275\u0275text(4, "arrow_back");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(5, "h1", 6);
        \u0275\u0275text(6, "Scenario Detail");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(7, ScenarioDetailComponent_ng_container_7_Template, 2, 2, "ng-container", 7);
        \u0275\u0275pipe(8, "async");
        \u0275\u0275template(9, ScenarioDetailComponent_ng_template_9_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor)(11, ScenarioDetailComponent_ng_template_11_Template, 2, 0, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r8 = \u0275\u0275reference(10);
        \u0275\u0275advance(7);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(8, 2, ctx.scenario$))("ngIfElse", loadingTpl_r8);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, JsonPipe, RouterModule, RouterLink, FormsModule, NgSelectOption, \u0275NgSelectMultipleOption, SelectControlValueAccessor, NgControlStatus, NgModel], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(ScenarioDetailComponent, { className: "ScenarioDetailComponent", filePath: "src\\app\\pages\\scenarios\\scenario-detail\\scenario-detail.component.ts", lineNumber: 19 });
})();
export {
  ScenarioDetailComponent
};
//# sourceMappingURL=chunk-PJT4DQGN.js.map
