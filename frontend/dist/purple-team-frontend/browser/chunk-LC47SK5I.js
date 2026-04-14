import {
  TargetsService
} from "./chunk-3YFA6EHO.js";
import {
  RulesService
} from "./chunk-VWNOTYHH.js";
import {
  DefaultValueAccessor,
  FormsModule,
  NgControlStatus,
  NgModel
} from "./chunk-QM7NEOAD.js";
import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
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
  ɵɵclassProp,
  ɵɵdefineComponent,
  ɵɵdefineInjectable,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind2,
  ɵɵproperty,
  ɵɵpureFunction1,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵtemplate,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1,
  ɵɵtwoWayBindingSet,
  ɵɵtwoWayListener,
  ɵɵtwoWayProperty
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/ai.service.ts
var AiService = class _AiService {
  constructor() {
    this.api = inject(ApiService);
  }
  decide(request) {
    return this.api.post("/api/ai/decide", request);
  }
  generateRuleTest(request) {
    return this.api.post("/api/ai/generate-rule-test", request);
  }
  generateTempAbility(request) {
    return this.api.post("/api/ai/generate-temp-ability", request);
  }
  getPendingReviews() {
    return this.api.get("/api/generated-tests?status=pending");
  }
  approveTest(id) {
    return this.api.put(`/api/generated-tests/${id}/approve`, {});
  }
  rejectTest(id, reason) {
    return this.api.put(`/api/generated-tests/${id}/reject`, { reason });
  }
  static {
    this.\u0275fac = function AiService_Factory(t) {
      return new (t || _AiService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _AiService, factory: _AiService.\u0275fac, providedIn: "root" });
  }
};

// src/app/pages/review-queue/review-queue.component.ts
var _c0 = (a0) => ["/rules", a0];
function ReviewQueueComponent_div_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 10)(1, "span", 5);
    \u0275\u0275text(2, "check_circle");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1("", ctx_r0.success, " ");
  }
}
function ReviewQueueComponent_div_12_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 11)(1, "span", 5);
    \u0275\u0275text(2, "error");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1("", ctx_r0.error, " ");
  }
}
function ReviewQueueComponent_div_13_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 12)(1, "span", 13);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, "Loading pending reviews... ");
    \u0275\u0275elementEnd();
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_span_9_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1, "Rule: ");
    \u0275\u0275elementStart(2, "span", 33);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const test_r2 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(test_r2.rule_title);
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_span_10_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const test_r2 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Rule #", test_r2.rule_id, "");
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_span_13_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1, "Target: ");
    \u0275\u0275elementStart(2, "span", 34);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const test_r2 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(test_r2.target_name);
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_span_14_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const test_r2 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Target #", test_r2.target_id, "");
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_div_33_Template(rf, ctx) {
  if (rf & 1) {
    const _r3 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "div", 35)(1, "label", 36);
    \u0275\u0275text(2, "Rejection Reason");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "input", 37);
    \u0275\u0275twoWayListener("ngModelChange", function ReviewQueueComponent_ng_container_14_div_4_div_1_div_33_Template_input_ngModelChange_3_listener($event) {
      \u0275\u0275restoreView(_r3);
      const ctx_r0 = \u0275\u0275nextContext(4);
      \u0275\u0275twoWayBindingSet(ctx_r0.rejectReason, $event) || (ctx_r0.rejectReason = $event);
      return \u0275\u0275resetView($event);
    });
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(4, "div", 14)(5, "button", 38);
    \u0275\u0275listener("click", function ReviewQueueComponent_ng_container_14_div_4_div_1_div_33_Template_button_click_5_listener() {
      \u0275\u0275restoreView(_r3);
      const test_r2 = \u0275\u0275nextContext().$implicit;
      const ctx_r0 = \u0275\u0275nextContext(3);
      return \u0275\u0275resetView(ctx_r0.confirmReject(test_r2));
    });
    \u0275\u0275elementStart(6, "span", 5);
    \u0275\u0275text(7);
    \u0275\u0275elementEnd();
    \u0275\u0275text(8, " Confirm Reject ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "button", 39);
    \u0275\u0275listener("click", function ReviewQueueComponent_ng_container_14_div_4_div_1_div_33_Template_button_click_9_listener() {
      \u0275\u0275restoreView(_r3);
      const ctx_r0 = \u0275\u0275nextContext(4);
      return \u0275\u0275resetView(ctx_r0.cancelReject());
    });
    \u0275\u0275text(10, " Cancel ");
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const test_r2 = \u0275\u0275nextContext().$implicit;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(3);
    \u0275\u0275twoWayProperty("ngModel", ctx_r0.rejectReason);
    \u0275\u0275advance(2);
    \u0275\u0275property("disabled", ctx_r0.processingId === test_r2.id);
    \u0275\u0275advance();
    \u0275\u0275classProp("animate-spin", ctx_r0.processingId === test_r2.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r0.processingId === test_r2.id ? "refresh" : "cancel", " ");
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_div_34_Template(rf, ctx) {
  if (rf & 1) {
    const _r4 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "div", 40)(1, "button", 41);
    \u0275\u0275listener("click", function ReviewQueueComponent_ng_container_14_div_4_div_1_div_34_Template_button_click_1_listener() {
      \u0275\u0275restoreView(_r4);
      const test_r2 = \u0275\u0275nextContext().$implicit;
      const ctx_r0 = \u0275\u0275nextContext(3);
      return \u0275\u0275resetView(ctx_r0.approve(test_r2));
    });
    \u0275\u0275elementStart(2, "span", 5);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
    \u0275\u0275text(4, " Approve ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(5, "button", 42);
    \u0275\u0275listener("click", function ReviewQueueComponent_ng_container_14_div_4_div_1_div_34_Template_button_click_5_listener() {
      \u0275\u0275restoreView(_r4);
      const test_r2 = \u0275\u0275nextContext().$implicit;
      const ctx_r0 = \u0275\u0275nextContext(3);
      return \u0275\u0275resetView(ctx_r0.startReject(test_r2.id));
    });
    \u0275\u0275elementStart(6, "span", 5);
    \u0275\u0275text(7, "cancel");
    \u0275\u0275elementEnd();
    \u0275\u0275text(8, " Reject ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "a", 43);
    \u0275\u0275text(10, " View Rule ");
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const test_r2 = \u0275\u0275nextContext().$implicit;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275property("disabled", ctx_r0.processingId === test_r2.id);
    \u0275\u0275advance();
    \u0275\u0275classProp("animate-spin", ctx_r0.processingId === test_r2.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r0.processingId === test_r2.id ? "refresh" : "check_circle", " ");
    \u0275\u0275advance(2);
    \u0275\u0275property("disabled", ctx_r0.processingId === test_r2.id);
    \u0275\u0275advance(4);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(6, _c0, test_r2.rule_id));
  }
}
function ReviewQueueComponent_ng_container_14_div_4_div_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 20)(1, "div", 21)(2, "div")(3, "div", 22)(4, "span", 23);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(6, "span", 24);
    \u0275\u0275text(7, "Pending Review");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(8, "div", 25);
    \u0275\u0275template(9, ReviewQueueComponent_ng_container_14_div_4_div_1_span_9_Template, 4, 1, "span", 9)(10, ReviewQueueComponent_ng_container_14_div_4_div_1_span_10_Template, 2, 1, "span", 9);
    \u0275\u0275elementStart(11, "span", 26);
    \u0275\u0275text(12, "|");
    \u0275\u0275elementEnd();
    \u0275\u0275template(13, ReviewQueueComponent_ng_container_14_div_4_div_1_span_13_Template, 4, 1, "span", 9)(14, ReviewQueueComponent_ng_container_14_div_4_div_1_span_14_Template, 2, 1, "span", 9);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(15, "span", 27);
    \u0275\u0275text(16);
    \u0275\u0275pipe(17, "date");
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(18, "div")(19, "div", 28)(20, "span", 5);
    \u0275\u0275text(21, "terminal");
    \u0275\u0275elementEnd();
    \u0275\u0275text(22, " Generated Command ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(23, "div", 29);
    \u0275\u0275text(24);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(25, "div")(26, "div", 28)(27, "span", 5);
    \u0275\u0275text(28, "shield");
    \u0275\u0275elementEnd();
    \u0275\u0275text(29, " Safety Analysis ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(30, "div", 30)(31, "p");
    \u0275\u0275text(32);
    \u0275\u0275elementEnd()()();
    \u0275\u0275template(33, ReviewQueueComponent_ng_container_14_div_4_div_1_div_33_Template, 11, 5, "div", 31)(34, ReviewQueueComponent_ng_container_14_div_4_div_1_div_34_Template, 11, 8, "div", 32);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const test_r2 = ctx.$implicit;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate1("Test #", test_r2.id, "");
    \u0275\u0275advance(4);
    \u0275\u0275property("ngIf", test_r2.rule_title);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !test_r2.rule_title);
    \u0275\u0275advance(3);
    \u0275\u0275property("ngIf", test_r2.target_name);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !test_r2.target_name);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind2(17, 12, test_r2.created_at, "medium"));
    \u0275\u0275advance(8);
    \u0275\u0275textInterpolate1(" ", test_r2.generated_command, " ");
    \u0275\u0275advance(7);
    \u0275\u0275classMap(ctx_r0.getSafetyClass(test_r2.safety_notes));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(test_r2.safety_notes || "No safety notes provided.");
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.rejectingId === test_r2.id);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.rejectingId !== test_r2.id);
  }
}
function ReviewQueueComponent_ng_container_14_div_4_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 18);
    \u0275\u0275template(1, ReviewQueueComponent_ng_container_14_div_4_div_1_Template, 35, 15, "div", 19);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext(2);
    \u0275\u0275advance();
    \u0275\u0275property("ngForOf", ctx_r0.tests);
  }
}
function ReviewQueueComponent_ng_container_14_div_5_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 44)(1, "span", 45);
    \u0275\u0275text(2, "rate_review");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "p", 46);
    \u0275\u0275text(4, "Queue is empty");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(5, "p", 47);
    \u0275\u0275text(6, "All AI-generated tests have been reviewed. Generate new tests using the AI tools.");
    \u0275\u0275elementEnd()();
  }
}
function ReviewQueueComponent_ng_container_14_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 14)(2, "span", 15);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(4, ReviewQueueComponent_ng_container_14_div_4_Template, 2, 1, "div", 16)(5, ReviewQueueComponent_ng_container_14_div_5_Template, 7, 0, "div", 17);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1(" ", ctx_r0.tests.length, " pending ");
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.tests.length > 0);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.tests.length === 0);
  }
}
var ReviewQueueComponent = class _ReviewQueueComponent {
  constructor() {
    this.aiService = inject(AiService);
    this.rulesService = inject(RulesService);
    this.targetsService = inject(TargetsService);
    this.tests = [];
    this.loading = true;
    this.error = "";
    this.success = "";
    this.processingId = null;
    this.rejectReason = "";
    this.rejectingId = null;
  }
  ngOnInit() {
    this.loadTests();
  }
  loadTests() {
    this.loading = true;
    this.aiService.getPendingReviews().pipe(catchError(() => {
      this.error = "Failed to load pending reviews";
      return of([]);
    })).subscribe((tests) => {
      this.tests = tests;
      this.loading = false;
    });
  }
  approve(test) {
    this.processingId = test.id;
    this.success = "";
    this.error = "";
    this.aiService.approveTest(test.id).subscribe({
      next: () => {
        this.success = `Test #${test.id} approved!`;
        this.tests = this.tests.filter((t) => t.id !== test.id);
        this.processingId = null;
      },
      error: (e) => {
        this.error = e?.error?.detail || "Failed to approve";
        this.processingId = null;
      }
    });
  }
  startReject(id) {
    this.rejectingId = id;
    this.rejectReason = "";
  }
  cancelReject() {
    this.rejectingId = null;
    this.rejectReason = "";
  }
  confirmReject(test) {
    this.processingId = test.id;
    this.success = "";
    this.error = "";
    this.aiService.rejectTest(test.id, this.rejectReason).subscribe({
      next: () => {
        this.success = `Test #${test.id} rejected.`;
        this.tests = this.tests.filter((t) => t.id !== test.id);
        this.processingId = null;
        this.rejectingId = null;
      },
      error: (e) => {
        this.error = e?.error?.detail || "Failed to reject";
        this.processingId = null;
      }
    });
  }
  getSafetyClass(notes) {
    if (!notes)
      return "text-gray-400";
    const lower = notes.toLowerCase();
    if (lower.includes("high") || lower.includes("danger") || lower.includes("critical"))
      return "text-red-400";
    if (lower.includes("medium") || lower.includes("moderate"))
      return "text-amber-400";
    return "text-green-400";
  }
  static {
    this.\u0275fac = function ReviewQueueComponent_Factory(t) {
      return new (t || _ReviewQueueComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _ReviewQueueComponent, selectors: [["app-review-queue"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 15, vars: 4, consts: [[1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], [1, "flex", "items-center", "gap-2", "text-gray-400", "hover:text-white", "border", "border-gray-700", "px-3", "py-2", "rounded-lg", "text-sm", "transition-colors", 3, "click"], [1, "material-icons", "text-sm"], ["class", "bg-green-900 bg-opacity-30 border border-green-700 rounded-lg p-3 text-green-300 text-sm flex items-center gap-2", 4, "ngIf"], ["class", "bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-3 text-red-300 text-sm flex items-center gap-2", 4, "ngIf"], ["class", "flex items-center justify-center h-32 text-gray-400", 4, "ngIf"], [4, "ngIf"], [1, "bg-green-900", "bg-opacity-30", "border", "border-green-700", "rounded-lg", "p-3", "text-green-300", "text-sm", "flex", "items-center", "gap-2"], [1, "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded-lg", "p-3", "text-red-300", "text-sm", "flex", "items-center", "gap-2"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"], [1, "flex", "items-center", "gap-2"], [1, "bg-amber-900", "text-amber-300", "text-xs", "px-2.5", "py-1", "rounded-full", "font-medium"], ["class", "space-y-4", 4, "ngIf"], ["class", "text-center py-16 text-gray-500", 4, "ngIf"], [1, "space-y-4"], ["class", "bg-gray-800 rounded-lg border border-gray-700 p-5 space-y-4", 4, "ngFor", "ngForOf"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5", "space-y-4"], [1, "flex", "items-start", "justify-between"], [1, "flex", "items-center", "gap-2", "mb-1"], [1, "text-gray-500", "text-xs", "font-mono"], [1, "bg-amber-900", "text-amber-300", "text-xs", "px-2", "py-0.5", "rounded-full"], [1, "text-gray-300", "text-sm"], [1, "mx-2", "text-gray-600"], [1, "text-gray-500", "text-xs"], [1, "text-gray-400", "text-xs", "uppercase", "tracking-wide", "mb-2", "flex", "items-center", "gap-1"], [1, "bg-gray-950", "rounded-lg", "p-3", "font-mono", "text-xs", "text-green-300", "overflow-auto", "max-h-32"], [1, "bg-gray-900", "rounded-lg", "p-3", "text-sm", "border", "border-gray-700"], ["class", "border border-red-700 rounded-lg p-3 space-y-3", 4, "ngIf"], ["class", "flex items-center gap-3 pt-1", 4, "ngIf"], [1, "text-purple-300"], [1, "text-blue-300"], [1, "border", "border-red-700", "rounded-lg", "p-3", "space-y-3"], [1, "block", "text-gray-300", "text-sm", "font-medium"], ["type", "text", "placeholder", "Explain why this test is being rejected...", 1, "w-full", "bg-gray-700", "border", "border-gray-600", "rounded-lg", "px-3", "py-2", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-red-500", "text-sm", 3, "ngModelChange", "ngModel"], [1, "flex", "items-center", "gap-1", "bg-red-700", "hover:bg-red-600", "disabled:opacity-50", "text-white", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", 3, "click", "disabled"], [1, "text-gray-400", "hover:text-white", "text-sm", "px-3", "py-2", 3, "click"], [1, "flex", "items-center", "gap-3", "pt-1"], [1, "flex", "items-center", "gap-2", "bg-green-700", "hover:bg-green-600", "disabled:opacity-50", "text-white", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "click", "disabled"], [1, "flex", "items-center", "gap-2", "bg-red-900", "hover:bg-red-800", "disabled:opacity-50", "text-red-300", "border", "border-red-700", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "click", "disabled"], [1, "text-purple-400", "hover:text-purple-300", "text-sm", 3, "routerLink"], [1, "text-center", "py-16", "text-gray-500"], [1, "material-icons", "text-5xl", "block", "mb-3"], [1, "text-lg", "mb-1"], [1, "text-sm"]], template: function ReviewQueueComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 0)(1, "div", 1)(2, "div")(3, "h1", 2);
        \u0275\u0275text(4, "Review Queue");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 3);
        \u0275\u0275text(6, "AI-generated tests pending safety review");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(7, "button", 4);
        \u0275\u0275listener("click", function ReviewQueueComponent_Template_button_click_7_listener() {
          return ctx.loadTests();
        });
        \u0275\u0275elementStart(8, "span", 5);
        \u0275\u0275text(9, "refresh");
        \u0275\u0275elementEnd();
        \u0275\u0275text(10, " Refresh ");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(11, ReviewQueueComponent_div_11_Template, 4, 1, "div", 6)(12, ReviewQueueComponent_div_12_Template, 4, 1, "div", 7)(13, ReviewQueueComponent_div_13_Template, 4, 0, "div", 8)(14, ReviewQueueComponent_ng_container_14_Template, 6, 3, "ng-container", 9);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        \u0275\u0275advance(11);
        \u0275\u0275property("ngIf", ctx.success);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.error);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.loading);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", !ctx.loading);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, DatePipe, RouterModule, RouterLink, FormsModule, DefaultValueAccessor, NgControlStatus, NgModel], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(ReviewQueueComponent, { className: "ReviewQueueComponent", filePath: "src\\app\\pages\\review-queue\\review-queue.component.ts", lineNumber: 18 });
})();
export {
  ReviewQueueComponent
};
//# sourceMappingURL=chunk-LC47SK5I.js.map
