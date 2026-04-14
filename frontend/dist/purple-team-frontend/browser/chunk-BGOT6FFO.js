import {
  StatusBadgeComponent
} from "./chunk-V62UJTZP.js";
import {
  RunsService
} from "./chunk-AXRBNYFQ.js";
import "./chunk-FSMHVVV4.js";
import {
  ActivatedRoute,
  AsyncPipe,
  CommonModule,
  DatePipe,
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
  ɵɵclassProp,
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
  ɵɵproperty,
  ɵɵpureFunction1,
  ɵɵreference,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1
} from "./chunk-2ETGY2NS.js";

// src/app/pages/runs/run-detail/run-detail.component.ts
var _c0 = (a0) => ["/scenarios", a0];
var _c1 = (a0) => ["/rules", a0];
function RunDetailComponent_ng_container_7_ng_container_1_div_20_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div")(1, "div", 14);
    \u0275\u0275text(2, "Scenario");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "a", 21);
    \u0275\u0275text(4);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const run_r1 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance(3);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(2, _c0, run_r1.scenario_id));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("#", run_r1.scenario_id, "");
  }
}
function RunDetailComponent_ng_container_7_ng_container_1_div_21_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div")(1, "div", 14);
    \u0275\u0275text(2, "Rule");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "a", 21);
    \u0275\u0275text(4);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const run_r1 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance(3);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(2, _c1, run_r1.rule_id));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("#", run_r1.rule_id, "");
  }
}
function RunDetailComponent_ng_container_7_ng_container_1_div_44_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 22)(1, "div", 14);
    \u0275\u0275text(2, "Notes");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "p", 23);
    \u0275\u0275text(4);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const run_r1 = \u0275\u0275nextContext(2).ngIf;
    \u0275\u0275advance(4);
    \u0275\u0275textInterpolate(run_r1.notes);
  }
}
function RunDetailComponent_ng_container_7_ng_container_1_div_45_div_6_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 28);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const line_r2 = ctx.$implicit;
    \u0275\u0275classProp("text-green-400", line_r2.includes("[SUCCESS]") || line_r2.includes("[DETECTED]"))("text-red-400", line_r2.includes("[ERROR]") || line_r2.includes("[FAILED]") || line_r2.includes("[MISSED]"))("text-amber-400", line_r2.includes("[WARNING]") || line_r2.includes("[PARTIAL]"))("text-gray-400", !line_r2.includes("[SUCCESS]") && !line_r2.includes("[DETECTED]") && !line_r2.includes("[ERROR]") && !line_r2.includes("[FAILED]") && !line_r2.includes("[MISSED]") && !line_r2.includes("[WARNING]") && !line_r2.includes("[PARTIAL]"));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", line_r2, " ");
  }
}
function RunDetailComponent_ng_container_7_ng_container_1_div_45_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 8)(1, "h3", 24)(2, "span", 25);
    \u0275\u0275text(3, "terminal");
    \u0275\u0275elementEnd();
    \u0275\u0275text(4, " Execution Log ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(5, "div", 26);
    \u0275\u0275template(6, RunDetailComponent_ng_container_7_ng_container_1_div_45_div_6_Template, 2, 9, "div", 27);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const run_r1 = \u0275\u0275nextContext(2).ngIf;
    const ctx_r2 = \u0275\u0275nextContext();
    \u0275\u0275advance(6);
    \u0275\u0275property("ngForOf", ctx_r2.getLogLines(run_r1));
  }
}
function RunDetailComponent_ng_container_7_ng_container_1_div_46_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 8)(1, "h3", 29);
    \u0275\u0275text(2, "Execution Log");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "p", 30);
    \u0275\u0275text(4, "No execution log available for this run.");
    \u0275\u0275elementEnd()();
  }
}
function RunDetailComponent_ng_container_7_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 8)(2, "div", 9)(3, "div")(4, "span", 10);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(6, "h2", 11);
    \u0275\u0275text(7);
    \u0275\u0275elementEnd()();
    \u0275\u0275element(8, "app-status-badge", 12);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "div", 13)(10, "div")(11, "div", 14);
    \u0275\u0275text(12, "Mode");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "div", 15);
    \u0275\u0275text(14);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(15, "div")(16, "div", 14);
    \u0275\u0275text(17, "Target");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(18, "div", 16);
    \u0275\u0275text(19);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(20, RunDetailComponent_ng_container_7_ng_container_1_div_20_Template, 5, 4, "div", 17)(21, RunDetailComponent_ng_container_7_ng_container_1_div_21_Template, 5, 4, "div", 17);
    \u0275\u0275elementStart(22, "div")(23, "div", 14);
    \u0275\u0275text(24, "Duration");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(25, "div", 16);
    \u0275\u0275text(26);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(27, "div")(28, "div", 14);
    \u0275\u0275text(29, "Detection Delay");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(30, "div", 16);
    \u0275\u0275text(31);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(32, "div")(33, "div", 14);
    \u0275\u0275text(34, "Started");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(35, "div", 18);
    \u0275\u0275text(36);
    \u0275\u0275pipe(37, "date");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(38, "div")(39, "div", 14);
    \u0275\u0275text(40, "Ended");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(41, "div", 18);
    \u0275\u0275text(42);
    \u0275\u0275pipe(43, "date");
    \u0275\u0275elementEnd()()();
    \u0275\u0275template(44, RunDetailComponent_ng_container_7_ng_container_1_div_44_Template, 5, 1, "div", 19);
    \u0275\u0275elementEnd();
    \u0275\u0275template(45, RunDetailComponent_ng_container_7_ng_container_1_div_45_Template, 7, 1, "div", 20)(46, RunDetailComponent_ng_container_7_ng_container_1_div_46_Template, 5, 0, "div", 20);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const run_r1 = \u0275\u0275nextContext().ngIf;
    const ctx_r2 = \u0275\u0275nextContext();
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate1("UUID: ", run_r1.run_uuid, "");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate1("Run #", run_r1.id, "");
    \u0275\u0275advance();
    \u0275\u0275property("status", run_r1.status);
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(run_r1.mode);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate1("Target #", run_r1.target_id, "");
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", run_r1.scenario_id);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", run_r1.rule_id);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(ctx_r2.getDuration(run_r1));
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(run_r1.detection_delay_seconds != null ? run_r1.detection_delay_seconds + "s" : "\u2014");
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind2(37, 14, run_r1.started_at, "medium"));
    \u0275\u0275advance(6);
    \u0275\u0275textInterpolate(run_r1.ended_at ? \u0275\u0275pipeBind2(43, 17, run_r1.ended_at, "medium") : "\u2014");
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", run_r1.notes);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", run_r1.execution_log);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !run_r1.execution_log);
  }
}
function RunDetailComponent_ng_container_7_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, RunDetailComponent_ng_container_7_ng_container_1_Template, 47, 20, "ng-container", 7);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const run_r1 = ctx.ngIf;
    \u0275\u0275nextContext();
    const notFoundTpl_r4 = \u0275\u0275reference(12);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", run_r1)("ngIfElse", notFoundTpl_r4);
  }
}
function RunDetailComponent_ng_template_9_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 31)(1, "span", 32);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, "Loading... ");
    \u0275\u0275elementEnd();
  }
}
function RunDetailComponent_ng_template_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 33);
    \u0275\u0275text(1, "Run not found.");
    \u0275\u0275elementEnd();
  }
}
var RunDetailComponent = class _RunDetailComponent {
  constructor() {
    this.runsService = inject(RunsService);
    this.route = inject(ActivatedRoute);
  }
  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get("id"));
    this.run$ = this.runsService.getById(id).pipe(catchError(() => of(null)));
  }
  getDuration(run) {
    if (!run.ended_at || !run.started_at)
      return "In progress...";
    const diff = new Date(run.ended_at).getTime() - new Date(run.started_at).getTime();
    const secs = Math.floor(diff / 1e3);
    if (secs < 60)
      return `${secs} seconds`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  }
  getLogLines(run) {
    if (!run.execution_log)
      return [];
    return run.execution_log.split("\n");
  }
  static {
    this.\u0275fac = function RunDetailComponent_Factory(t) {
      return new (t || _RunDetailComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _RunDetailComponent, selectors: [["app-run-detail"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 13, vars: 4, consts: [["loadingTpl", ""], ["notFoundTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "gap-3"], ["routerLink", "/runs", 1, "text-gray-400", "hover:text-white", "transition-colors"], [1, "material-icons"], [1, "text-2xl", "font-bold", "text-white"], [4, "ngIf", "ngIfElse"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5"], [1, "flex", "items-start", "justify-between", "mb-4"], [1, "text-gray-500", "text-xs", "font-mono"], [1, "text-white", "text-xl", "font-bold", "mt-1"], [3, "status"], [1, "grid", "grid-cols-2", "md:grid-cols-4", "gap-4", "text-sm"], [1, "text-gray-500", "text-xs", "uppercase", "tracking-wide", "mb-1"], [1, "text-gray-200", "capitalize"], [1, "text-gray-200"], [4, "ngIf"], [1, "text-gray-200", "text-xs"], ["class", "mt-4 pt-4 border-t border-gray-700", 4, "ngIf"], ["class", "bg-gray-800 rounded-lg border border-gray-700 p-5", 4, "ngIf"], [1, "text-purple-400", "hover:underline", 3, "routerLink"], [1, "mt-4", "pt-4", "border-t", "border-gray-700"], [1, "text-gray-300", "text-sm"], [1, "text-white", "font-semibold", "mb-3", "flex", "items-center", "gap-2"], [1, "material-icons", "text-lg"], [1, "bg-gray-950", "rounded-lg", "p-4", "font-mono", "text-xs", "overflow-auto", "max-h-80"], ["class", "py-0.5", 3, "text-green-400", "text-red-400", "text-amber-400", "text-gray-400", 4, "ngFor", "ngForOf"], [1, "py-0.5"], [1, "text-white", "font-semibold", "mb-3"], [1, "text-gray-500", "text-sm"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"], [1, "text-center", "py-12", "text-gray-500"]], template: function RunDetailComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 2)(1, "div", 3)(2, "a", 4)(3, "span", 5);
        \u0275\u0275text(4, "arrow_back");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(5, "h1", 6);
        \u0275\u0275text(6, "Run Detail");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(7, RunDetailComponent_ng_container_7_Template, 2, 2, "ng-container", 7);
        \u0275\u0275pipe(8, "async");
        \u0275\u0275template(9, RunDetailComponent_ng_template_9_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor)(11, RunDetailComponent_ng_template_11_Template, 2, 0, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r5 = \u0275\u0275reference(10);
        \u0275\u0275advance(7);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(8, 2, ctx.run$))("ngIfElse", loadingTpl_r5);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, DatePipe, RouterModule, RouterLink, StatusBadgeComponent], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(RunDetailComponent, { className: "RunDetailComponent", filePath: "src\\app\\pages\\runs\\run-detail\\run-detail.component.ts", lineNumber: 16 });
})();
export {
  RunDetailComponent
};
//# sourceMappingURL=chunk-BGOT6FFO.js.map
