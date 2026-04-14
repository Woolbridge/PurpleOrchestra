import {
  CampaignsService
} from "./chunk-ZJNFHE47.js";
import {
  StatusBadgeComponent
} from "./chunk-V62UJTZP.js";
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
  ɵɵpureFunction1,
  ɵɵreference,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1
} from "./chunk-2ETGY2NS.js";

// src/app/pages/campaigns/campaigns-list/campaigns-list.component.ts
var _c0 = (a0) => ["/campaigns", a0];
function CampaignsListComponent_div_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 10);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.launchSuccess);
  }
}
function CampaignsListComponent_div_12_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 11);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.launchError);
  }
}
function CampaignsListComponent_ng_container_13_div_2_span_15_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275pipe(2, "date");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const campaign_r2 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Started ", \u0275\u0275pipeBind2(2, 1, campaign_r2.started_at, "medium"), "");
  }
}
function CampaignsListComponent_ng_container_13_div_2_button_19_Template(rf, ctx) {
  if (rf & 1) {
    const _r3 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 27);
    \u0275\u0275listener("click", function CampaignsListComponent_ng_container_13_div_2_button_19_Template_button_click_0_listener($event) {
      \u0275\u0275restoreView(_r3);
      const campaign_r2 = \u0275\u0275nextContext().$implicit;
      const ctx_r0 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r0.launchCampaign($event, campaign_r2.id));
    });
    \u0275\u0275elementStart(1, "span", 6);
    \u0275\u0275text(2, "rocket_launch");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Launch ");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275property("disabled", ctx_r0.launching);
  }
}
function CampaignsListComponent_ng_container_13_div_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 15)(1, "div", 16)(2, "div", 17)(3, "div", 18)(4, "h3", 19);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd();
    \u0275\u0275element(6, "app-status-badge", 20);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(7, "p", 21);
    \u0275\u0275text(8);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(9, "div", 22)(10, "span");
    \u0275\u0275text(11);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(12, "span");
    \u0275\u0275text(13);
    \u0275\u0275pipe(14, "date");
    \u0275\u0275elementEnd();
    \u0275\u0275template(15, CampaignsListComponent_ng_container_13_div_2_span_15_Template, 3, 4, "span", 23);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(16, "div", 24)(17, "a", 25);
    \u0275\u0275text(18, " View ");
    \u0275\u0275elementEnd();
    \u0275\u0275template(19, CampaignsListComponent_ng_container_13_div_2_button_19_Template, 4, 1, "button", 26);
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    const campaign_r2 = ctx.$implicit;
    \u0275\u0275advance(5);
    \u0275\u0275textInterpolate(campaign_r2.name);
    \u0275\u0275advance();
    \u0275\u0275property("status", campaign_r2.status);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(campaign_r2.description);
    \u0275\u0275advance(3);
    \u0275\u0275textInterpolate1("", (campaign_r2.items == null ? null : campaign_r2.items.length) || 0, " items");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate1("Created ", \u0275\u0275pipeBind2(14, 8, campaign_r2.created_at, "mediumDate"), "");
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", campaign_r2.started_at);
    \u0275\u0275advance(2);
    \u0275\u0275property("routerLink", \u0275\u0275pureFunction1(11, _c0, campaign_r2.id));
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", campaign_r2.status === "draft");
  }
}
function CampaignsListComponent_ng_container_13_div_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 28)(1, "span", 29);
    \u0275\u0275text(2, "campaign");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " No campaigns yet. Create your first campaign. ");
    \u0275\u0275elementEnd();
  }
}
function CampaignsListComponent_ng_container_13_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 12);
    \u0275\u0275template(2, CampaignsListComponent_ng_container_13_div_2_Template, 20, 13, "div", 13);
    \u0275\u0275elementEnd();
    \u0275\u0275template(3, CampaignsListComponent_ng_container_13_div_3_Template, 4, 0, "div", 14);
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const campaigns_r4 = ctx.ngIf;
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", campaigns_r4);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", !campaigns_r4.length);
  }
}
function CampaignsListComponent_ng_template_15_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 30)(1, "span", 31);
    \u0275\u0275text(2, "refresh");
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Loading campaigns... ");
    \u0275\u0275elementEnd();
  }
}
var CampaignsListComponent = class _CampaignsListComponent {
  constructor() {
    this.campaignsService = inject(CampaignsService);
    this.launching = false;
    this.launchError = "";
    this.launchSuccess = "";
  }
  ngOnInit() {
    this.campaigns$ = this.campaignsService.getAll().pipe(catchError(() => of([])));
  }
  launchCampaign(event, id) {
    event.stopPropagation();
    event.preventDefault();
    this.launching = true;
    this.launchError = "";
    this.launchSuccess = "";
    this.campaignsService.launch(id).subscribe({
      next: () => {
        this.launchSuccess = `Campaign #${id} launched!`;
        this.launching = false;
        this.campaigns$ = this.campaignsService.getAll().pipe(catchError(() => of([])));
      },
      error: (e) => {
        this.launchError = e?.error?.detail || "Failed to launch campaign";
        this.launching = false;
      }
    });
  }
  static {
    this.\u0275fac = function CampaignsListComponent_Factory(t) {
      return new (t || _CampaignsListComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _CampaignsListComponent, selectors: [["app-campaigns-list"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 17, vars: 6, consts: [["loadingTpl", ""], [1, "p-6", "space-y-6"], [1, "flex", "items-center", "justify-between"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm", "mt-1"], ["routerLink", "/campaigns/new", 1, "flex", "items-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "text-white", "px-4", "py-2", "rounded-lg", "text-sm", "font-medium", "transition-colors"], [1, "material-icons", "text-sm"], ["class", "bg-green-900 bg-opacity-30 border border-green-700 rounded-lg p-3 text-green-300 text-sm", 4, "ngIf"], ["class", "bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-3 text-red-300 text-sm", 4, "ngIf"], [4, "ngIf", "ngIfElse"], [1, "bg-green-900", "bg-opacity-30", "border", "border-green-700", "rounded-lg", "p-3", "text-green-300", "text-sm"], [1, "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded-lg", "p-3", "text-red-300", "text-sm"], [1, "space-y-3"], ["class", "bg-gray-800 rounded-lg border border-gray-700 p-5 hover:border-gray-600 transition-colors", 4, "ngFor", "ngForOf"], ["class", "text-center py-12 text-gray-500", 4, "ngIf"], [1, "bg-gray-800", "rounded-lg", "border", "border-gray-700", "p-5", "hover:border-gray-600", "transition-colors"], [1, "flex", "items-start", "justify-between"], [1, "flex-1"], [1, "flex", "items-center", "gap-3", "mb-1"], [1, "text-white", "font-semibold"], [3, "status"], [1, "text-gray-400", "text-sm", "mb-3"], [1, "flex", "items-center", "gap-4", "text-xs", "text-gray-500"], [4, "ngIf"], [1, "flex", "items-center", "gap-2", "ml-4"], [1, "text-purple-400", "hover:text-purple-300", "text-sm", "px-3", "py-1.5", "border", "border-purple-700", "rounded-lg", 3, "routerLink"], ["class", "flex items-center gap-1 bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors", 3, "disabled", "click", 4, "ngIf"], [1, "flex", "items-center", "gap-1", "bg-green-700", "hover:bg-green-600", "disabled:opacity-50", "text-white", "px-3", "py-1.5", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "click", "disabled"], [1, "text-center", "py-12", "text-gray-500"], [1, "material-icons", "text-4xl", "block", "mb-2"], [1, "flex", "items-center", "justify-center", "h-32", "text-gray-400"], [1, "material-icons", "animate-spin", "mr-2"]], template: function CampaignsListComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 1)(1, "div", 2)(2, "div")(3, "h1", 3);
        \u0275\u0275text(4, "Campaigns");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(5, "p", 4);
        \u0275\u0275text(6, "Orchestrated multi-scenario test campaigns");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(7, "a", 5)(8, "span", 6);
        \u0275\u0275text(9, "add");
        \u0275\u0275elementEnd();
        \u0275\u0275text(10, " New Campaign ");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(11, CampaignsListComponent_div_11_Template, 2, 1, "div", 7)(12, CampaignsListComponent_div_12_Template, 2, 1, "div", 8)(13, CampaignsListComponent_ng_container_13_Template, 4, 2, "ng-container", 9);
        \u0275\u0275pipe(14, "async");
        \u0275\u0275template(15, CampaignsListComponent_ng_template_15_Template, 4, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const loadingTpl_r5 = \u0275\u0275reference(16);
        \u0275\u0275advance(11);
        \u0275\u0275property("ngIf", ctx.launchSuccess);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.launchError);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(14, 4, ctx.campaigns$))("ngIfElse", loadingTpl_r5);
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, DatePipe, RouterModule, RouterLink, StatusBadgeComponent], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(CampaignsListComponent, { className: "CampaignsListComponent", filePath: "src\\app\\pages\\campaigns\\campaigns-list\\campaigns-list.component.ts", lineNumber: 16 });
})();
export {
  CampaignsListComponent
};
//# sourceMappingURL=chunk-SZGE7IRQ.js.map
