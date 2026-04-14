import {
  ScenariosService
} from "./chunk-NOHSI3WQ.js";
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
  map,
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

// src/app/pages/scenarios/scenarios-list/scenarios-list.component.ts
var _c0 = (a0) => ["/scenarios", a0];
function ScenariosListComponent_option_15_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 13);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const tactic_r2 = ctx.$implicit;
    \u0275\u0275property("value", tactic_r2);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(tactic_r2);
  }
}
function ScenariosListComponent_option_19_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 13);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const platform_r3 = ctx.$implicit;
    \u0275\u0275property("value", platform_r3);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(platform_r3);
  }
}
function ScenariosListComponent_ng_container_20_ng_container_2_a_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "a", 18)(1, "div", 19)(2, "span", 20);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(4, "span", 21);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(6, "h3", 22);
    \u0275\u0275text(7);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(8, "p", 23);
    \u0275\u0275text(9);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(10, "div", 24)(11, "span", 25);
    \u0275\u0275text(12);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "span", 26);
    \u0275\u0275text(14);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(15, "span", 27);
    \u0275\u0275text(16);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(17, "span", 26);
    \u0275\u0275text(18);
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const scenario_r4 = \u0275\u0275nextContext().$implicit;
    const ctx_r4 = \u0275\u0275nextContext(2);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(15, _c0, scenario_r4.id));
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(scenario_r4.scenario_code);
    \u0275\u0275advance();
    \u0275\u0275classMap(!scenario_r4.enabled ? "bg-gray-700 text-gray-500" : "bg-green-900 text-green-300");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", scenario_r4.enabled ? "Enabled" : "Disabled", " ");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r4.name);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r4.description);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(scenario_r4.technique_id);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r4.getTacticBadge(scenario_r4.tactic));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(scenario_r4.tactic);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(scenario_r4.platform);
    \u0275\u0275advance();
    \u0275\u0275classMap(ctx_r4.getExecutorBadge(scenario_r4.executor_type));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(scenario_r4.executor_type);
  }
}
function ScenariosListComponent_ng_container_20_ng_container_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, ScenariosListComponent_ng_container_20_ng_container_2_a_1_Template, 19, 17, "a", 17);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const scenario_r4 = ctx.$implicit;
    const ctx_r4 = \u0275\u0275nextContext(2);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r4.matchesFilter(scenario_r4));
  }
}
function ScenariosListComponent_ng_container_20_div_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 28)(1, "span", 29);
    \u0275\u0275text(2, "science");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " No scenarios found. ");
    \u0275\u0275elementEnd();
  }
}
function ScenariosListComponent_ng_container_20_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 14);
    \u0275\u0275template(2, ScenariosListComponent_ng_container_20_ng_container_2_Template, 2, 1, "ng-container", 15);
    \u0275\u0275elementEnd();
    \u0275\u0275template(3, ScenariosListComponent_ng_container_20_div_3_Template, 4, 0, "div", 16);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const scenarios_r6 = ctx.ngIf;
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", scenarios_r6);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !scenarios_r6.length);
  }
}
function ScenariosListComponent_ng_template_22_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 30)(1, "span", 31);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Loading scenarios... ");
    \u0275\u0275elementEnd();
  }
}
var ScenariosListComponent = class _ScenariosListComponent {
  constructor() {
    this.scenariosService = inject(ScenariosService);
    this.searchTerm = "";
    this.filterTactic = "";
    this.filterPlatform = "";
    this.tactics = [];
    this.platforms = [];
  }
  ngOnInit() {
    this.scenarios$ = this.scenariosService.getAll().pipe(catchError(() => of([])), map((scenarios) => {
      this.tactics = [...new Set(scenarios.map((s) => s.tactic).filter(Boolean))];
      this.platforms = [...new Set(scenarios.map((s) => s.platform).filter(Boolean))];
      return scenarios;
    }));
  }
  getExecutorBadge(type) {
    const map2 = {
      caldera: "bg-purple-900 text-purple-300",
      kali: "bg-red-900 text-red-300",
      script: "bg-cyan-900 text-cyan-300"
    };
    return map2[type] ?? "bg-gray-700 text-gray-300";
  }
  getTacticBadge(tactic) {
    return "bg-blue-900 text-blue-300";
  }
  matchesFilter(s) {
    const term = this.searchTerm.toLowerCase();
    const matchSearch = !term || s.name.toLowerCase().includes(term) || s.technique_id.toLowerCase().includes(term) || s.scenario_code.toLowerCase().includes(term);
    const matchTactic = !this.filterTactic || s.tactic === this.filterTactic;
    const matchPlatform = !this.filterPlatform || s.platform === this.filterPlatform;
    return matchSearch && matchTactic && matchPlatform;
  }
  static {
    this.\u0275fac = function ScenariosListComponent_Factory(t) {
      return new (t || _ScenariosListComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _ScenariosListComponent, selectors: [["app-scenarios-list"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 24, vars: 9, consts: [["loadingTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], [1, "flex", "flex-wrap", "gap-3"], [1, "relative", "flex-1", "min-w-48"], [1, "material-icons", "absolute", "left-3", "top-1/2", "-translate-y-1/2", "text-gray-400", "text-lg"], ["type", "text", "placeholder", "Search scenarios...", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "pl-10", "pr-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel"], [1, "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel"], ["value", ""], [3, "value", 4, "ngFor", "ngForOf"], [4, "ngIf", "ngIfElse"], [3, "value"], [1, "grid", "grid-cols-1", "md:grid-cols-2", "xl:grid-cols-3", "gap-4"], [4, "ngFor", "ngForOf"], ["class", "text-center py-12 text-gray-500", 4, "ngIf"], ["class", "bg-gray-800 rounded-lg border border-gray-700 p-4 hover:border-purple-500 transition-colors block", 3, "routerLink", 4, "ngIf"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-4", "hover:border-purple-500", "transition-colors", "block", 3, "routerLink"], [1, "flex", "items-start", "justify-between", "mb-2"], [1, "text-gray-500", "text-xs", "font-mono"], [1, "text-xs", "px-2", "py-0.5", "rounded-full"], [1, "text-white", "font-semibold", "text-sm", "mb-2", "line-clamp-2"], [1, "text-gray-400", "text-xs", "mb-3", "line-clamp-2"], [1, "flex", "flex-wrap", "gap-1.5"], [1, "bg-orange-900", "text-orange-300", "text-xs", "px-2", "py-0.5", "rounded-full", "font-mono"], [1, "text-xs", "px-2", "py-0.5", "rounded-full", "capitalize"], [1, "bg-gray-700", "text-gray-300", "text-xs", "px-2", "py-0.5", "rounded-full", "capitalize"], [1, "text-center", "py-12", "text-gray-500"], [1, "material-icons", "text-4xl", "block", "mb-2"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"]], template: function ScenariosListComponent_Template(rf, ctx) {
      if (rf & 1) {
        const _r1 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "div", 1)(1, "div", 2)(2, "div")(3, "h1", 3);
        \u0275\u0275text(4, "Scenarios");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 4);
        \u0275\u0275text(6, "ATT&CK-mapped attack simulation scenarios");
        \u0275\u0275elementEnd()()();
        \u0275\u0275elementStart(7, "div", 5)(8, "div", 6)(9, "span", 7);
        \u0275\u0275text(10, "search");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(11, "input", 8);
        \u0275\u0275twoWayListener("ngModelChange", function ScenariosListComponent_Template_input_ngModelChange_11_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.searchTerm, $event) || (ctx.searchTerm = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(12, "select", 9);
        \u0275\u0275twoWayListener("ngModelChange", function ScenariosListComponent_Template_select_ngModelChange_12_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.filterTactic, $event) || (ctx.filterTactic = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementStart(13, "option", 10);
        \u0275\u0275text(14, "All Tactics");
        \u0275\u0275elementEnd();
        \u0275\u0275template(15, ScenariosListComponent_option_15_Template, 2, 2, "option", 11);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(16, "select", 9);
        \u0275\u0275twoWayListener("ngModelChange", function ScenariosListComponent_Template_select_ngModelChange_16_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.filterPlatform, $event) || (ctx.filterPlatform = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementStart(17, "option", 10);
        \u0275\u0275text(18, "All Platforms");
        \u0275\u0275elementEnd();
        \u0275\u0275template(19, ScenariosListComponent_option_19_Template, 2, 2, "option", 11);
        \u0275\u0275elementEnd()();
        \u0275\u0275template(20, ScenariosListComponent_ng_container_20_Template, 4, 2, "ng-container", 12);
        \u0275\u0275pipe(21, "async");
        \u0275\u0275template(22, ScenariosListComponent_ng_template_22_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r7 = \u0275\u0275reference(23);
        \u0275\u0275advance(11);
        \u0275\u0275twoWayProperty("ngModel", ctx.searchTerm);
        \u0275\u0275advance();
        \u0275\u0275twoWayProperty("ngModel", ctx.filterTactic);
        \u0275\u0275advance(3);
        \u0275\u0275property("ngForOf", ctx.tactics);
        \u0275\u0275advance();
        \u0275\u0275twoWayProperty("ngModel", ctx.filterPlatform);
        \u0275\u0275advance(3);
        \u0275\u0275property("ngForOf", ctx.platforms);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(21, 7, ctx.scenarios$))("ngIfElse", loadingTpl_r7);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, RouterModule, RouterLink, FormsModule, NgSelectOption, \u0275NgSelectMultipleOption, DefaultValueAccessor, SelectControlValueAccessor, NgControlStatus, NgModel], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(ScenariosListComponent, { className: "ScenariosListComponent", filePath: "src\\app\\pages\\scenarios\\scenarios-list\\scenarios-list.component.ts", lineNumber: 16 });
})();
export {
  ScenariosListComponent
};
//# sourceMappingURL=chunk-TULURGPY.js.map
