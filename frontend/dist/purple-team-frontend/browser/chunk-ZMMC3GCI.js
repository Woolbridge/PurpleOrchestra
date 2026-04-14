import {
  StatusBadgeComponent
} from "./chunk-V62UJTZP.js";
import {
  RunsService
} from "./chunk-AXRBNYFQ.js";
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
  ɵɵclassMap,
  ɵɵdefineComponent,
  ɵɵelement,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵpipeBind2,
  ɵɵproperty,
  ɵɵpureFunction1,
  ɵɵreference,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1,
  ɵɵtwoWayBindingSet,
  ɵɵtwoWayListener,
  ɵɵtwoWayProperty
} from "./chunk-2ETGY2NS.js";

// src/app/pages/runs/runs-list/runs-list.component.ts
var _c0 = (a0) => ["/runs", a0];
function RunsListComponent_ng_container_36_ng_container_20_tr_1_span_10_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const run_r2 = \u0275\u0275nextContext(2).$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Scenario #", run_r2.scenario_id, "");
  }
}
function RunsListComponent_ng_container_36_ng_container_20_tr_1_span_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const run_r2 = \u0275\u0275nextContext(2).$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Rule #", run_r2.rule_id, "");
  }
}
function RunsListComponent_ng_container_36_ng_container_20_tr_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "tr", 27)(1, "td", 28);
    \u0275\u0275text(2);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "td", 29)(4, "span", 30);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(6, "td", 31)(7, "div");
    \u0275\u0275text(8);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "div", 32);
    \u0275\u0275template(10, RunsListComponent_ng_container_36_ng_container_20_tr_1_span_10_Template, 2, 1, "span", 33)(11, RunsListComponent_ng_container_36_ng_container_20_tr_1_span_11_Template, 2, 1, "span", 33);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(12, "td", 29);
    \u0275\u0275element(13, "app-status-badge", 34);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(14, "td", 35);
    \u0275\u0275text(15);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(16, "td", 36);
    \u0275\u0275text(17);
    \u0275\u0275pipe(18, "date");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(19, "td", 36);
    \u0275\u0275text(20);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const run_r2 = \u0275\u0275nextContext().$implicit;
    const ctx_r2 = \u0275\u0275nextContext(2);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(15, _c0, run_r2.id));
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate1("#", run_r2.id, "");
    \u0275\u0275advance(2);
    \u0275\u0275classMap(run_r2.mode === "scenario" ? "bg-blue-900 text-blue-300" : "bg-purple-900 text-purple-300");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", run_r2.mode, " ");
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1("Target #", run_r2.target_id, "");
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", run_r2.scenario_id);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", run_r2.rule_id);
    \u0275\u0275advance(2);
    \u0275\u0275property("status", run_r2.status);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(ctx_r2.getDuration(run_r2));
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind2(18, 12, run_r2.started_at, "medium"));
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1(" ", run_r2.detection_delay_seconds != null ? run_r2.detection_delay_seconds + "s" : "\u2014", " ");
  }
}
function RunsListComponent_ng_container_36_ng_container_20_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, RunsListComponent_ng_container_36_ng_container_20_tr_1_Template, 21, 17, "tr", 26);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const run_r2 = ctx.$implicit;
    const ctx_r2 = \u0275\u0275nextContext(2);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r2.matchesFilter(run_r2));
  }
}
function RunsListComponent_ng_container_36_div_21_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 37)(1, "span", 38);
    \u0275\u0275text(2, "play_circle");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " No runs yet. ");
    \u0275\u0275elementEnd();
  }
}
function RunsListComponent_ng_container_36_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 20)(2, "table", 21)(3, "thead")(4, "tr", 22)(5, "th", 23);
    \u0275\u0275text(6, "ID");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(7, "th", 23);
    \u0275\u0275text(8, "Mode");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "th", 23);
    \u0275\u0275text(10, "Target");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(11, "th", 23);
    \u0275\u0275text(12, "Status");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "th", 23);
    \u0275\u0275text(14, "Duration");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(15, "th", 23);
    \u0275\u0275text(16, "Started");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(17, "th", 23);
    \u0275\u0275text(18, "Delay");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(19, "tbody");
    \u0275\u0275template(20, RunsListComponent_ng_container_36_ng_container_20_Template, 2, 1, "ng-container", 24);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(21, RunsListComponent_ng_container_36_div_21_Template, 4, 0, "div", 25);
    \u0275\u0275elementEnd();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const runs_r4 = ctx.ngIf;
    \u0275\u0275advance(20);
    \u0275\u0275property("ngForOf", runs_r4);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !runs_r4.length);
  }
}
function RunsListComponent_ng_template_38_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 39)(1, "span", 40);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Loading runs... ");
    \u0275\u0275elementEnd();
  }
}
var RunsListComponent = class _RunsListComponent {
  constructor() {
    this.runsService = inject(RunsService);
    this.filterStatus = "";
    this.filterMode = "";
  }
  ngOnInit() {
    this.runs$ = this.runsService.getAll().pipe(catchError(() => of([])));
  }
  matchesFilter(run) {
    const matchStatus = !this.filterStatus || run.status === this.filterStatus;
    const matchMode = !this.filterMode || run.mode === this.filterMode;
    return matchStatus && matchMode;
  }
  getDuration(run) {
    if (!run.ended_at || !run.started_at)
      return "\u2014";
    const diff = new Date(run.ended_at).getTime() - new Date(run.started_at).getTime();
    const secs = Math.floor(diff / 1e3);
    if (secs < 60)
      return `${secs}s`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  }
  static {
    this.\u0275fac = function RunsListComponent_Factory(t) {
      return new (t || _RunsListComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _RunsListComponent, selectors: [["app-runs-list"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 40, vars: 6, consts: [["loadingTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], [1, "flex", "flex-wrap", "gap-3"], [1, "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel"], ["value", ""], ["value", "DETECTED"], ["value", "MISSED"], ["value", "PARTIAL"], ["value", "RUNNING"], ["value", "PENDING"], ["value", "EXECUTION_FAILED"], ["value", "ENV_NOT_COMPATIBLE"], ["value", "REJECTED_BY_SAFETY_FILTER"], ["value", "NOT_TESTABLE_AUTOMATICALLY"], ["value", "scenario"], ["value", "rule"], [4, "ngIf", "ngIfElse"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "overflow-hidden"], [1, "w-full", "text-sm"], [1, "border-b", "border-gray-700"], [1, "text-left", "text-gray-400", "font-medium", "px-4", "py-3"], [4, "ngFor", "ngForOf"], ["class", "text-center py-12 text-gray-500", 4, "ngIf"], ["class", "border-b border-gray-700 hover:bg-gray-750 cursor-pointer transition-colors", 3, "routerLink", 4, "ngIf"], [1, "border-b", "border-gray-700", "hover:bg-gray-750", "cursor-pointer", "transition-colors", 3, "routerLink"], [1, "px-4", "py-3", "font-mono", "text-purple-300", "text-xs"], [1, "px-4", "py-3"], [1, "text-xs", "px-2", "py-0.5", "rounded-full", "capitalize"], [1, "px-4", "py-3", "text-gray-300"], [1, "text-gray-500", "text-xs"], [4, "ngIf"], [3, "status"], [1, "px-4", "py-3", "text-gray-400", "text-xs", "font-mono"], [1, "px-4", "py-3", "text-gray-400", "text-xs"], [1, "text-center", "py-12", "text-gray-500"], [1, "material-icons", "text-4xl", "block", "mb-2"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"]], template: function RunsListComponent_Template(rf, ctx) {
      if (rf & 1) {
        const _r1 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "div", 1)(1, "div", 2)(2, "div")(3, "h1", 3);
        \u0275\u0275text(4, "Runs");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 4);
        \u0275\u0275text(6, "Execution history and results");
        \u0275\u0275elementEnd()()();
        \u0275\u0275elementStart(7, "div", 5)(8, "select", 6);
        \u0275\u0275twoWayListener("ngModelChange", function RunsListComponent_Template_select_ngModelChange_8_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.filterStatus, $event) || (ctx.filterStatus = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementStart(9, "option", 7);
        \u0275\u0275text(10, "All Statuses");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(11, "option", 8);
        \u0275\u0275text(12, "DETECTED");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(13, "option", 9);
        \u0275\u0275text(14, "MISSED");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(15, "option", 10);
        \u0275\u0275text(16, "PARTIAL");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(17, "option", 11);
        \u0275\u0275text(18, "RUNNING");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(19, "option", 12);
        \u0275\u0275text(20, "PENDING");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(21, "option", 13);
        \u0275\u0275text(22, "EXECUTION_FAILED");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(23, "option", 14);
        \u0275\u0275text(24, "ENV_NOT_COMPATIBLE");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(25, "option", 15);
        \u0275\u0275text(26, "REJECTED_BY_SAFETY_FILTER");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(27, "option", 16);
        \u0275\u0275text(28, "NOT_TESTABLE_AUTOMATICALLY");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(29, "select", 6);
        \u0275\u0275twoWayListener("ngModelChange", function RunsListComponent_Template_select_ngModelChange_29_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.filterMode, $event) || (ctx.filterMode = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementStart(30, "option", 7);
        \u0275\u0275text(31, "All Modes");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(32, "option", 17);
        \u0275\u0275text(33, "Scenario");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(34, "option", 18);
        \u0275\u0275text(35, "Rule");
        \u0275\u0275elementEnd()()();
        \u0275\u0275template(36, RunsListComponent_ng_container_36_Template, 22, 2, "ng-container", 19);
        \u0275\u0275pipe(37, "async");
        \u0275\u0275template(38, RunsListComponent_ng_template_38_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r5 = \u0275\u0275reference(39);
        \u0275\u0275advance(8);
        \u0275\u0275twoWayProperty("ngModel", ctx.filterStatus);
        \u0275\u0275advance(21);
        \u0275\u0275twoWayProperty("ngModel", ctx.filterMode);
        \u0275\u0275advance(7);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(37, 4, ctx.runs$))("ngIfElse", loadingTpl_r5);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, DatePipe, RouterModule, RouterLink, FormsModule, NgSelectOption, \u0275NgSelectMultipleOption, SelectControlValueAccessor, NgControlStatus, NgModel, StatusBadgeComponent], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(RunsListComponent, { className: "RunsListComponent", filePath: "src\\app\\pages\\runs\\runs-list\\runs-list.component.ts", lineNumber: 17 });
})();
export {
  RunsListComponent
};
//# sourceMappingURL=chunk-ZMMC3GCI.js.map
