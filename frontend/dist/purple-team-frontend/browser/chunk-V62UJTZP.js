import {
  CommonModule,
  NgClass,
  ɵsetClassDebugInfo,
  ɵɵStandaloneFeature,
  ɵɵadvance,
  ɵɵdefineComponent,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵproperty,
  ɵɵtext,
  ɵɵtextInterpolate1
} from "./chunk-2ETGY2NS.js";

// src/app/shared/components/status-badge/status-badge.component.ts
var StatusBadgeComponent = class _StatusBadgeComponent {
  constructor() {
    this.status = "";
  }
  get badgeClass() {
    const map = {
      "DETECTED": "bg-green-900 text-green-300",
      "MISSED": "bg-red-900 text-red-300",
      "PARTIAL": "bg-amber-900 text-amber-300",
      "RUNNING": "bg-blue-900 text-blue-300",
      "PENDING": "bg-gray-700 text-gray-300",
      "EXECUTION_FAILED": "bg-red-900 text-red-300",
      "ENV_NOT_COMPATIBLE": "bg-orange-900 text-orange-300",
      "REJECTED_BY_SAFETY_FILTER": "bg-yellow-900 text-yellow-300",
      "NOT_TESTABLE_AUTOMATICALLY": "bg-gray-700 text-gray-400",
      // Campaign statuses
      "draft": "bg-gray-700 text-gray-300",
      "running": "bg-blue-900 text-blue-300",
      "completed": "bg-green-900 text-green-300",
      "failed": "bg-red-900 text-red-300"
    };
    return map[this.status] ?? "bg-gray-700 text-gray-300";
  }
  static {
    this.\u0275fac = function StatusBadgeComponent_Factory(t) {
      return new (t || _StatusBadgeComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _StatusBadgeComponent, selectors: [["app-status-badge"]], inputs: { status: "status" }, standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 2, vars: 2, consts: [[1, "inline-flex", "items-center", "px-2.5", "py-0.5", "rounded-full", "text-xs", "font-medium", 3, "ngClass"]], template: function StatusBadgeComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "span", 0);
        \u0275\u0275text(1);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        \u0275\u0275property("ngClass", ctx.badgeClass);
        \u0275\u0275advance();
        \u0275\u0275textInterpolate1(" ", ctx.status, " ");
      }
    }, dependencies: [CommonModule, NgClass], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(StatusBadgeComponent, { className: "StatusBadgeComponent", filePath: "src\\app\\shared\\components\\status-badge\\status-badge.component.ts", lineNumber: 15 });
})();

export {
  StatusBadgeComponent
};
//# sourceMappingURL=chunk-V62UJTZP.js.map
