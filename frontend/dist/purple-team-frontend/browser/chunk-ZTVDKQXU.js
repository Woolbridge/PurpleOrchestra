import {
  TargetsService
} from "./chunk-3YFA6EHO.js";
import {
  DefaultValueAccessor,
  FormsModule,
  NgControlStatus,
  NgModel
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

// src/app/pages/targets/targets-list/targets-list.component.ts
var _c0 = (a0) => ["/targets", a0, "edit"];
function TargetsListComponent_div_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 12);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r1.error, " ");
  }
}
function TargetsListComponent_ng_container_16_ng_container_1_ng_container_20_tr_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "tr", 21)(1, "td", 22)(2, "div", 23);
    \u0275\u0275text(3);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(4, "div", 24);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(6, "td", 25);
    \u0275\u0275text(7);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(8, "td", 22)(9, "span", 26);
    \u0275\u0275text(10);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(11, "td", 27);
    \u0275\u0275text(12);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "td", 22)(14, "span", 28);
    \u0275\u0275text(15);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(16, "td", 22)(17, "div", 29)(18, "span", 23);
    \u0275\u0275text(19);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(20, "span", 30);
    \u0275\u0275text(21, "scenarios");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(22, "td", 22)(23, "a", 31);
    \u0275\u0275text(24, " Edit ");
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const target_r3 = \u0275\u0275nextContext().$implicit;
    const readiness_r4 = \u0275\u0275nextContext().ngIf;
    const ctx_r1 = \u0275\u0275nextContext(2);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate(target_r3.name);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate1("PAW: ", target_r3.caldera_paw || "\u2014", "");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(target_r3.ip);
    \u0275\u0275advance(2);
    \u0275\u0275classMap(ctx_r1.getPlatformBadge(target_r3.platform));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", target_r3.platform, " ");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(target_r3.wazuh_agent_name || "\u2014");
    \u0275\u0275advance(2);
    \u0275\u0275classMap(ctx_r1.getStatusBadge(target_r3.is_active));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", target_r3.is_active ? "Active" : "Inactive", " ");
    \u0275\u0275advance(4);
    \u0275\u0275textInterpolate(ctx_r1.getReadinessCount(readiness_r4, target_r3.id));
    \u0275\u0275advance(4);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(12, _c0, target_r3.id));
  }
}
function TargetsListComponent_ng_container_16_ng_container_1_ng_container_20_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, TargetsListComponent_ng_container_16_ng_container_1_ng_container_20_tr_1_Template, 25, 14, "tr", 20);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const target_r3 = ctx.$implicit;
    const ctx_r1 = \u0275\u0275nextContext(3);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !ctx_r1.searchTerm || target_r3.name.toLowerCase().includes(ctx_r1.searchTerm.toLowerCase()) || target_r3.ip.includes(ctx_r1.searchTerm));
  }
}
function TargetsListComponent_ng_container_16_ng_container_1_div_21_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 32)(1, "span", 33);
    \u0275\u0275text(2, "computer");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " No targets yet. Add your first target to get started. ");
    \u0275\u0275elementEnd();
  }
}
function TargetsListComponent_ng_container_16_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 14)(2, "table", 15)(3, "thead")(4, "tr", 16)(5, "th", 17);
    \u0275\u0275text(6, "Name");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(7, "th", 17);
    \u0275\u0275text(8, "IP Address");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "th", 17);
    \u0275\u0275text(10, "Platform");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(11, "th", 17);
    \u0275\u0275text(12, "Wazuh Agent");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(13, "th", 17);
    \u0275\u0275text(14, "Status");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(15, "th", 17);
    \u0275\u0275text(16, "Readiness");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(17, "th", 17);
    \u0275\u0275text(18, "Actions");
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(19, "tbody");
    \u0275\u0275template(20, TargetsListComponent_ng_container_16_ng_container_1_ng_container_20_Template, 2, 1, "ng-container", 18);
    \u0275\u0275elementEnd()();
    \u0275\u0275template(21, TargetsListComponent_ng_container_16_ng_container_1_div_21_Template, 4, 0, "div", 19);
    \u0275\u0275elementEnd();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const targets_r5 = \u0275\u0275nextContext().ngIf;
    \u0275\u0275advance(20);
    \u0275\u0275property("ngForOf", targets_r5);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !targets_r5.length);
  }
}
function TargetsListComponent_ng_container_16_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, TargetsListComponent_ng_container_16_ng_container_1_Template, 22, 2, "ng-container", 13);
    \u0275\u0275pipe(2, "async");
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(2, 1, ctx_r1.readiness$));
  }
}
function TargetsListComponent_ng_template_18_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 34)(1, "span", 35);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Loading targets... ");
    \u0275\u0275elementEnd();
  }
}
var TargetsListComponent = class _TargetsListComponent {
  constructor() {
    this.targetsService = inject(TargetsService);
    this.searchTerm = "";
    this.loading = true;
    this.error = "";
  }
  ngOnInit() {
    this.targets$ = this.targetsService.getAll().pipe(catchError(() => {
      this.error = "Failed to load targets";
      return of([]);
    }));
    this.readiness$ = this.targetsService.getReadiness().pipe(catchError(() => of([])));
  }
  getPlatformBadge(platform) {
    return platform === "windows" ? "bg-blue-900 text-blue-300" : "bg-green-900 text-green-300";
  }
  getStatusBadge(isActive) {
    return isActive ? "bg-green-900 text-green-300" : "bg-gray-700 text-gray-400";
  }
  getReadinessCount(readiness, targetId) {
    return readiness.find((r) => r.target_id === targetId)?.compatible_scenarios ?? 0;
  }
  static {
    this.\u0275fac = function TargetsListComponent_Factory(t) {
      return new (t || _TargetsListComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _TargetsListComponent, selectors: [["app-targets-list"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 20, vars: 6, consts: [["loadingTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], ["routerLink", "/targets/new", 1, "flex", "items-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "text-white", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", "transition-colors"], [1, "material-icons", "text-sm"], ["class", "bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-4 text-red-300", 4, "ngIf"], [1, "relative"], [1, "material-icons", "absolute", "left-3", "top-1/2", "-translate-y-1/2", "text-gray-400", "text-lg"], ["type", "text", "placeholder", "Search targets...", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "pl-10", "pr-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel"], [4, "ngIf", "ngIfElse"], [1, "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded-lg", "p-4", "text-red-300"], [4, "ngIf"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "overflow-hidden"], [1, "w-full", "text-sm"], [1, "border-b", "border-gray-700"], [1, "text-left", "text-gray-400", "font-medium", "px-4", "py-3"], [4, "ngFor", "ngForOf"], ["class", "text-center py-12 text-gray-500", 4, "ngIf"], ["class", "border-b border-gray-700 hover:bg-gray-750 transition-colors", 4, "ngIf"], [1, "border-b", "border-gray-700", "hover:bg-gray-750", "transition-colors"], [1, "px-4", "py-3"], [1, "text-white", "font-medium"], [1, "text-gray-500", "text-xs", "mt-0.5"], [1, "px-4", "py-3", "text-gray-300", "font-mono"], [1, "inline-flex", "items-center", "px-2.5", "py-0.5", "rounded-full", "text-xs", "font-medium", "capitalize"], [1, "px-4", "py-3", "text-gray-300"], [1, "inline-flex", "items-center", "px-2.5", "py-0.5", "rounded-full", "text-xs", "font-medium"], [1, "flex", "items-center", "gap-2"], [1, "text-gray-500", "text-xs"], [1, "text-purple-400", "hover:text-purple-300", "text-xs", "font-medium", 3, "routerLink"], [1, "text-center", "py-12", "text-gray-500"], [1, "material-icons", "text-4xl", "block", "mb-2"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"]], template: function TargetsListComponent_Template(rf, ctx) {
      if (rf & 1) {
        const _r1 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "div", 1)(1, "div", 2)(2, "div")(3, "h1", 3);
        \u0275\u0275text(4, "Targets");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 4);
        \u0275\u0275text(6, "Manage your test target machines");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(7, "a", 5)(8, "span", 6);
        \u0275\u0275text(9, "add");
        \u0275\u0275elementEnd();
        \u0275\u0275text(10, " Add Target ");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(11, TargetsListComponent_div_11_Template, 2, 1, "div", 7);
        \u0275\u0275elementStart(12, "div", 8)(13, "span", 9);
        \u0275\u0275text(14, "search");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(15, "input", 10);
        \u0275\u0275twoWayListener("ngModelChange", function TargetsListComponent_Template_input_ngModelChange_15_listener($event) {
          \u0275\u0275restoreView(_r1);
          \u0275\u0275twoWayBindingSet(ctx.searchTerm, $event) || (ctx.searchTerm = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275elementEnd()();
        \u0275\u0275template(16, TargetsListComponent_ng_container_16_Template, 3, 3, "ng-container", 11);
        \u0275\u0275pipe(17, "async");
        \u0275\u0275template(18, TargetsListComponent_ng_template_18_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r6 = \u0275\u0275reference(19);
        \u0275\u0275advance(11);
        \u0275\u0275property("ngIf", ctx.error);
        \u0275\u0275advance(4);
        \u0275\u0275twoWayProperty("ngModel", ctx.searchTerm);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(17, 4, ctx.targets$))("ngIfElse", loadingTpl_r6);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, RouterModule, RouterLink, FormsModule, DefaultValueAccessor, NgControlStatus, NgModel], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(TargetsListComponent, { className: "TargetsListComponent", filePath: "src\\app\\pages\\targets\\targets-list\\targets-list.component.ts", lineNumber: 16 });
})();
export {
  TargetsListComponent
};
//# sourceMappingURL=chunk-ZTVDKQXU.js.map
