import {
  RulesService
} from "./chunk-VWNOTYHH.js";
import {
  DefaultValueAccessor,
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
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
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

// src/app/pages/rules/rules-list/rules-list.component.ts
var _c0 = (a0) => ["/rules", a0];
function RulesListComponent_ng_container_23_ng_container_18_tr_1_span_14_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 33);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const rule_r2 = \u0275\u0275nextContext(2).$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", rule_r2.mapped_technique, " ");
  }
}
function RulesListComponent_ng_container_23_ng_container_18_tr_1_span_15_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 34);
    \u0275\u0275text(1, "\u2014");
    \u0275\u0275elementEnd();
  }
}
function RulesListComponent_ng_container_23_ng_container_18_tr_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "tr", 23)(1, "td", 24);
    \u0275\u0275text(2);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "td", 25)(4, "div", 26);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(6, "div", 27);
    \u0275\u0275text(7);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(8, "td", 25)(9, "span", 28);
    \u0275\u0275text(10);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(11, "td", 29);
    \u0275\u0275text(12);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "td", 25);
    \u0275\u0275template(14, RulesListComponent_ng_container_23_ng_container_18_tr_1_span_14_Template, 2, 1, "span", 30)(15, RulesListComponent_ng_container_23_ng_container_18_tr_1_span_15_Template, 2, 0, "span", 31);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(16, "td", 25)(17, "span", 32);
    \u0275\u0275text(18);
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const rule_r2 = \u0275\u0275nextContext().$implicit;
    const ctx_r2 = \u0275\u0275nextContext(2);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(13, _c0, rule_r2.id));
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(rule_r2.wazuh_rule_id);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(rule_r2.title);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(rule_r2.description);
    \u0275\u0275advance(2);
    \u0275\u0275classMap(ctx_r2.getLevelBadgeColor(rule_r2.level));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", rule_r2.level, " ");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(rule_r2.platform || "\u2014");
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", rule_r2.mapped_technique);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !rule_r2.mapped_technique);
    \u0275\u0275advance(2);
    \u0275\u0275classMap(ctx_r2.getTestabilityBadge(rule_r2.testability_status));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", rule_r2.testability_status, " ");
  }
}
function RulesListComponent_ng_container_23_ng_container_18_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, RulesListComponent_ng_container_23_ng_container_18_tr_1_Template, 19, 15, "tr", 22);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const rule_r2 = ctx.$implicit;
    const ctx_r2 = \u0275\u0275nextContext(2);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r2.matchesFilter(rule_r2));
  }
}
function RulesListComponent_ng_container_23_div_19_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 35)(1, "span", 36);
    \u0275\u0275text(2, "rule");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " No rules found. ");
    \u0275\u0275elementEnd();
  }
}
function RulesListComponent_ng_container_23_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 16)(2, "table", 17)(3, "thead")(4, "tr", 18)(5, "th", 19);
    \u0275\u0275text(6, "Rule ID");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(7, "th", 19);
    \u0275\u0275text(8, "Title");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "th", 19);
    \u0275\u0275text(10, "Level");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(11, "th", 19);
    \u0275\u0275text(12, "Platform");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "th", 19);
    \u0275\u0275text(14, "Technique");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(15, "th", 19);
    \u0275\u0275text(16, "Testability");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(17, "tbody");
    \u0275\u0275template(18, RulesListComponent_ng_container_23_ng_container_18_Template, 2, 1, "ng-container", 20);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(19, RulesListComponent_ng_container_23_div_19_Template, 4, 0, "div", 21);
    \u0275\u0275elementEnd();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const rules_r4 = ctx.ngIf;
    \u0275\u0275advance(18);
    \u0275\u0275property("ngForOf", rules_r4);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !rules_r4.length);
  }
}
function RulesListComponent_ng_template_25_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 37)(1, "span", 38);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Loading rules... ");
    \u0275\u0275elementEnd();
  }
}
var RulesListComponent = class _RulesListComponent {
  constructor() {
    this.rulesService = inject(RulesService);
    this.searchTerm = "";
    this.filterStatus = "";
  }
  ngOnInit() {
    this.rules$ = this.rulesService.getAll().pipe(catchError(() => of([])));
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
    const map = {
      automatable: "bg-green-900 text-green-300",
      requires_specific_environment: "bg-amber-900 text-amber-300",
      not_recommended: "bg-red-900 text-red-300",
      unknown: "bg-gray-700 text-gray-400"
    };
    return map[status] ?? "bg-gray-700 text-gray-400";
  }
  matchesFilter(rule) {
    const term = this.searchTerm.toLowerCase();
    const matchSearch = !term || rule.title.toLowerCase().includes(term) || rule.wazuh_rule_id.includes(term) || (rule.mapped_technique || "").toLowerCase().includes(term);
    const matchStatus = !this.filterStatus || rule.testability_status === this.filterStatus;
    return matchSearch && matchStatus;
  }
  static {
    this.\u0275fac = function RulesListComponent_Factory(t) {
      return new (t || _RulesListComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _RulesListComponent, selectors: [["app-rules-list"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 27, vars: 6, consts: [["loadingTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], [1, "flex", "flex-wrap", "gap-3"], [1, "relative", "flex-1", "min-w-48"], [1, "material-icons", "absolute", "left-3", "top-1/2", "-translate-y-1/2", "text-gray-400", "text-lg"], ["type", "text", "placeholder", "Search by title, rule ID, or technique...", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "pl-10", "pr-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel"], [1, "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel"], ["value", ""], ["value", "automatable"], ["value", "requires_specific_environment"], ["value", "not_recommended"], ["value", "unknown"], [4, "ngIf", "ngIfElse"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "overflow-hidden"], [1, "w-full", "text-sm"], [1, "border-b", "border-gray-700"], [1, "text-left", "text-gray-400", "font-medium", "px-4", "py-3"], [4, "ngFor", "ngForOf"], ["class", "text-center py-12 text-gray-500", 4, "ngIf"], ["class", "border-b border-gray-700 hover:bg-gray-750 cursor-pointer transition-colors", 3, "routerLink", 4, "ngIf"], [1, "border-b", "border-gray-700", "hover:bg-gray-750", "cursor-pointer", "transition-colors", 3, "routerLink"], [1, "px-4", "py-3", "font-mono", "text-purple-300", "text-xs"], [1, "px-4", "py-3"], [1, "text-white", "font-medium"], [1, "text-gray-500", "text-xs", "mt-0.5", "truncate", "max-w-xs"], [1, "inline-flex", "items-center", "px-2.5", "py-0.5", "rounded-full", "text-xs", "font-medium"], [1, "px-4", "py-3", "text-gray-300", "capitalize"], ["class", "bg-orange-900 text-orange-300 text-xs px-2 py-0.5 rounded-full font-mono", 4, "ngIf"], ["class", "text-gray-500", 4, "ngIf"], [1, "inline-flex", "items-center", "px-2.5", "py-0.5", "rounded-full", "text-xs", "font-medium", "capitalize"], [1, "bg-orange-900", "text-orange-300", "text-xs", "px-2", "py-0.5", "rounded-full", "font-mono"], [1, "text-gray-500"], [1, "text-center", "py-12", "text-gray-500"], [1, "material-icons", "text-4xl", "block", "mb-2"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"]], template: function RulesListComponent_Template(rf, ctx) {
      if (rf & 1) {
        const _r1 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "div", 1)(1, "div", 2)(2, "div")(3, "h1", 3);
        \u0275\u0275text(4, "Rules");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 4);
        \u0275\u0275text(6, "Wazuh detection rules with ATT&CK mapping");
        \u0275\u0275elementEnd()()();
        \u0275\u0275elementStart(7, "div", 5)(8, "div", 6)(9, "span", 7);
        \u0275\u0275text(10, "search");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(11, "input", 8);
        \u0275\u0275twoWayListener("ngModelChange", function RulesListComponent_Template_input_ngModelChange_11_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.searchTerm, $event) || (ctx.searchTerm = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(12, "select", 9);
        \u0275\u0275twoWayListener("ngModelChange", function RulesListComponent_Template_select_ngModelChange_12_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.filterStatus, $event) || (ctx.filterStatus = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementStart(13, "option", 10);
        \u0275\u0275text(14, "All Testability");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(15, "option", 11);
        \u0275\u0275text(16, "Automatable");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(17, "option", 12);
        \u0275\u0275text(18, "Requires Specific Env");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(19, "option", 13);
        \u0275\u0275text(20, "Not Recommended");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(21, "option", 14);
        \u0275\u0275text(22, "Unknown");
        \u0275\u0275elementEnd()()();
        \u0275\u0275template(23, RulesListComponent_ng_container_23_Template, 20, 2, "ng-container", 15);
        \u0275\u0275pipe(24, "async");
        \u0275\u0275template(25, RulesListComponent_ng_template_25_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r5 = \u0275\u0275reference(26);
        \u0275\u0275advance(11);
        \u0275\u0275twoWayProperty("ngModel", ctx.searchTerm);
        \u0275\u0275advance();
        \u0275\u0275twoWayProperty("ngModel", ctx.filterStatus);
        \u0275\u0275advance(11);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(24, 4, ctx.rules$))("ngIfElse", loadingTpl_r5);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, RouterModule, RouterLink, FormsModule, NgSelectOption, \u0275NgSelectMultipleOption, DefaultValueAccessor, SelectControlValueAccessor, NgControlStatus, NgModel], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(RulesListComponent, { className: "RulesListComponent", filePath: "src\\app\\pages\\rules\\rules-list\\rules-list.component.ts", lineNumber: 16 });
})();
export {
  RulesListComponent
};
//# sourceMappingURL=chunk-YODMXSNW.js.map
