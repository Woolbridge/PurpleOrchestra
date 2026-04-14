import {
  CampaignsService
} from "./chunk-ZJNFHE47.js";
import {
  ScenariosService
} from "./chunk-NOHSI3WQ.js";
import {
  TargetsService
} from "./chunk-3YFA6EHO.js";
import {
  RulesService
} from "./chunk-VWNOTYHH.js";
import {
  DefaultValueAccessor,
  FormBuilder,
  FormControlName,
  FormGroupDirective,
  FormsModule,
  NgControlStatus,
  NgControlStatusGroup,
  NgModel,
  NgSelectOption,
  ReactiveFormsModule,
  SelectControlValueAccessor,
  Validators,
  ɵNgNoValidate,
  ɵNgSelectMultipleOption
} from "./chunk-QM7NEOAD.js";
import "./chunk-FSMHVVV4.js";
import {
  ActivatedRoute,
  AsyncPipe,
  CommonModule,
  NgForOf,
  NgIf,
  Router,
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
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵproperty,
  ɵɵpureFunction0,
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

// src/app/pages/campaigns/campaign-builder/campaign-builder.component.ts
var _c0 = () => ({ standalone: true });
function CampaignBuilderComponent_div_10_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 23);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.success);
  }
}
function CampaignBuilderComponent_div_11_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 24);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.error);
  }
}
function CampaignBuilderComponent_div_24_div_1_span_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 34);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    let tmp_5_0;
    const item_r3 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Scenario #", (tmp_5_0 = item_r3.get("scenario_id")) == null ? null : tmp_5_0.value, "");
  }
}
function CampaignBuilderComponent_div_24_div_1_span_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 35);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    let tmp_5_0;
    const item_r3 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1("Rule #", (tmp_5_0 = item_r3.get("rule_id")) == null ? null : tmp_5_0.value, "");
  }
}
function CampaignBuilderComponent_div_24_div_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r2 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "div", 27)(1, "div", 28);
    \u0275\u0275template(2, CampaignBuilderComponent_div_24_div_1_span_2_Template, 2, 1, "span", 29)(3, CampaignBuilderComponent_div_24_div_1_span_3_Template, 2, 1, "span", 30);
    \u0275\u0275elementStart(4, "span", 31);
    \u0275\u0275text(5);
    \u0275\u0275elementEnd()();
    \u0275\u0275elementStart(6, "button", 32);
    \u0275\u0275listener("click", function CampaignBuilderComponent_div_24_div_1_Template_button_click_6_listener() {
      const i_r4 = \u0275\u0275restoreView(_r2).index;
      const ctx_r0 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r0.removeItem(i_r4));
    });
    \u0275\u0275elementStart(7, "span", 33);
    \u0275\u0275text(8, "delete");
    \u0275\u0275elementEnd()()();
  }
  if (rf & 2) {
    let tmp_4_0;
    let tmp_5_0;
    let tmp_6_0;
    const item_r3 = ctx.$implicit;
    \u0275\u0275advance(2);
    \u0275\u0275property("ngIf", (tmp_4_0 = item_r3.get("scenario_id")) == null ? null : tmp_4_0.value);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", (tmp_5_0 = item_r3.get("rule_id")) == null ? null : tmp_5_0.value);
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate1("\u2192 Target #", (tmp_6_0 = item_r3.get("target_id")) == null ? null : tmp_6_0.value, "");
  }
}
function CampaignBuilderComponent_div_24_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 25);
    \u0275\u0275template(1, CampaignBuilderComponent_div_24_div_1_Template, 9, 3, "div", 26);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275property("ngForOf", ctx_r0.items.controls);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_5_option_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 40);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const s_r7 = ctx.$implicit;
    \u0275\u0275property("ngValue", s_r7.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(s_r7.name);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_5_Template(rf, ctx) {
  if (rf & 1) {
    const _r6 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "select", 39);
    \u0275\u0275twoWayListener("ngModelChange", function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_5_Template_select_ngModelChange_0_listener($event) {
      \u0275\u0275restoreView(_r6);
      const ctx_r0 = \u0275\u0275nextContext(4);
      \u0275\u0275twoWayBindingSet(ctx_r0.addScenarioId, $event) || (ctx_r0.addScenarioId = $event);
      return \u0275\u0275resetView($event);
    });
    \u0275\u0275elementStart(1, "option", 40);
    \u0275\u0275text(2, "-- Select Scenario --");
    \u0275\u0275elementEnd();
    \u0275\u0275template(3, CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_5_option_3_Template, 2, 2, "option", 41);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const scenarios_r8 = \u0275\u0275nextContext(3).ngIf;
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275twoWayProperty("ngModel", ctx_r0.addScenarioId);
    \u0275\u0275property("ngModelOptions", \u0275\u0275pureFunction0(4, _c0));
    \u0275\u0275advance();
    \u0275\u0275property("ngValue", null);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", scenarios_r8);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_6_option_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 40);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const r_r10 = ctx.$implicit;
    \u0275\u0275property("ngValue", r_r10.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(r_r10.title);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_6_Template(rf, ctx) {
  if (rf & 1) {
    const _r9 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "select", 39);
    \u0275\u0275twoWayListener("ngModelChange", function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_6_Template_select_ngModelChange_0_listener($event) {
      \u0275\u0275restoreView(_r9);
      const ctx_r0 = \u0275\u0275nextContext(4);
      \u0275\u0275twoWayBindingSet(ctx_r0.addRuleId, $event) || (ctx_r0.addRuleId = $event);
      return \u0275\u0275resetView($event);
    });
    \u0275\u0275elementStart(1, "option", 40);
    \u0275\u0275text(2, "-- Select Rule --");
    \u0275\u0275elementEnd();
    \u0275\u0275template(3, CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_6_option_3_Template, 2, 2, "option", 41);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const rules_r11 = \u0275\u0275nextContext(2).ngIf;
    const ctx_r0 = \u0275\u0275nextContext(2);
    \u0275\u0275twoWayProperty("ngModel", ctx_r0.addRuleId);
    \u0275\u0275property("ngModelOptions", \u0275\u0275pureFunction0(4, _c0));
    \u0275\u0275advance();
    \u0275\u0275property("ngValue", null);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", rules_r11);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_option_13_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "option", 40);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const t_r12 = ctx.$implicit;
    \u0275\u0275property("ngValue", t_r12.id);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(t_r12.name);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r5 = \u0275\u0275getCurrentView();
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275elementStart(1, "div", 36)(2, "div")(3, "label", 37);
    \u0275\u0275text(4);
    \u0275\u0275elementEnd();
    \u0275\u0275template(5, CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_5_Template, 4, 5, "select", 38)(6, CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_select_6_Template, 4, 5, "select", 38);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(7, "div")(8, "label", 37);
    \u0275\u0275text(9, "Target");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(10, "select", 39);
    \u0275\u0275twoWayListener("ngModelChange", function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_Template_select_ngModelChange_10_listener($event) {
      \u0275\u0275restoreView(_r5);
      const ctx_r0 = \u0275\u0275nextContext(3);
      \u0275\u0275twoWayBindingSet(ctx_r0.addTargetId, $event) || (ctx_r0.addTargetId = $event);
      return \u0275\u0275resetView($event);
    });
    \u0275\u0275elementStart(11, "option", 40);
    \u0275\u0275text(12, "-- Select Target --");
    \u0275\u0275elementEnd();
    \u0275\u0275template(13, CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_option_13_Template, 2, 2, "option", 41);
    \u0275\u0275elementEnd()()();
    \u0275\u0275elementStart(14, "button", 42);
    \u0275\u0275listener("click", function CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_Template_button_click_14_listener() {
      \u0275\u0275restoreView(_r5);
      const ctx_r0 = \u0275\u0275nextContext(3);
      return \u0275\u0275resetView(ctx_r0.addItem());
    });
    \u0275\u0275elementStart(15, "span", 43);
    \u0275\u0275text(16, "add_circle");
    \u0275\u0275elementEnd();
    \u0275\u0275text(17, " Add to Campaign ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const targets_r13 = ctx.ngIf;
    const ctx_r0 = \u0275\u0275nextContext(3);
    \u0275\u0275advance(4);
    \u0275\u0275textInterpolate(ctx_r0.addItemType === "scenario" ? "Scenario" : "Rule");
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.addItemType === "scenario");
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", ctx_r0.addItemType === "rule");
    \u0275\u0275advance(4);
    \u0275\u0275twoWayProperty("ngModel", ctx_r0.addTargetId);
    \u0275\u0275property("ngModelOptions", \u0275\u0275pureFunction0(7, _c0));
    \u0275\u0275advance();
    \u0275\u0275property("ngValue", null);
    \u0275\u0275advance(2);
    \u0275\u0275property("ngForOf", targets_r13);
  }
}
function CampaignBuilderComponent_ng_container_33_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, CampaignBuilderComponent_ng_container_33_ng_container_1_ng_container_1_Template, 18, 8, "ng-container", 18);
    \u0275\u0275pipe(2, "async");
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext(2);
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(2, 1, ctx_r0.targets$));
  }
}
function CampaignBuilderComponent_ng_container_33_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275template(1, CampaignBuilderComponent_ng_container_33_ng_container_1_Template, 3, 3, "ng-container", 18);
    \u0275\u0275pipe(2, "async");
    \u0275\u0275elementContainerEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(2, 1, ctx_r0.rules$));
  }
}
function CampaignBuilderComponent_button_36_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "button", 44);
    \u0275\u0275text(1, " Create Campaign ");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275property("disabled", ctx_r0.form.invalid || ctx_r0.loading || ctx_r0.items.length === 0);
  }
}
function CampaignBuilderComponent_button_37_Template(rf, ctx) {
  if (rf & 1) {
    const _r14 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 45);
    \u0275\u0275listener("click", function CampaignBuilderComponent_button_37_Template_button_click_0_listener() {
      \u0275\u0275restoreView(_r14);
      const ctx_r0 = \u0275\u0275nextContext();
      return \u0275\u0275resetView(ctx_r0.launchCampaign());
    });
    \u0275\u0275elementStart(1, "span", 43);
    \u0275\u0275text(2);
    \u0275\u0275elementEnd();
    \u0275\u0275text(3, " Launch Campaign ");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275property("disabled", ctx_r0.launching);
    \u0275\u0275advance();
    \u0275\u0275classProp("animate-spin", ctx_r0.launching);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx_r0.launching ? "refresh" : "rocket_launch");
  }
}
var CampaignBuilderComponent = class _CampaignBuilderComponent {
  constructor() {
    this.fb = inject(FormBuilder);
    this.campaignsService = inject(CampaignsService);
    this.scenariosService = inject(ScenariosService);
    this.rulesService = inject(RulesService);
    this.targetsService = inject(TargetsService);
    this.router = inject(Router);
    this.route = inject(ActivatedRoute);
    this.campaign = null;
    this.isEdit = false;
    this.loading = false;
    this.error = "";
    this.success = "";
    this.launching = false;
    this.addItemType = "scenario";
    this.addScenarioId = null;
    this.addRuleId = null;
    this.addTargetId = null;
  }
  ngOnInit() {
    this.form = this.fb.group({
      name: ["", [Validators.required, Validators.minLength(2)]],
      description: [""],
      items: this.fb.array([])
    });
    this.scenarios$ = this.scenariosService.getAll().pipe(catchError(() => of([])));
    this.rules$ = this.rulesService.getAll().pipe(catchError(() => of([])));
    this.targets$ = this.targetsService.getAll().pipe(catchError(() => of([])));
    const id = this.route.snapshot.paramMap.get("id");
    if (id && id !== "new") {
      this.isEdit = true;
      this.campaignsService.getById(Number(id)).subscribe({
        next: (campaign) => {
          this.campaign = campaign;
          this.form.patchValue({ name: campaign.name, description: campaign.description });
          const itemsArray = this.form.get("items");
          itemsArray.clear();
          (campaign.items || []).forEach((item) => {
            itemsArray.push(this.fb.group(item));
          });
        },
        error: () => {
          this.error = "Failed to load campaign";
        }
      });
    }
  }
  get items() {
    return this.form.get("items");
  }
  addItem() {
    if (!this.addTargetId)
      return;
    const item = { target_id: this.addTargetId };
    if (this.addItemType === "scenario" && this.addScenarioId) {
      item["scenario_id"] = this.addScenarioId;
    } else if (this.addItemType === "rule" && this.addRuleId) {
      item["rule_id"] = this.addRuleId;
    } else
      return;
    this.items.push(this.fb.group(item));
  }
  removeItem(index) {
    this.items.removeAt(index);
  }
  onSubmit() {
    if (this.form.invalid)
      return;
    this.loading = true;
    this.error = "";
    this.campaignsService.create(this.form.value).subscribe({
      next: (c) => {
        this.success = `Campaign "${c.name}" created!`;
        this.loading = false;
        setTimeout(() => this.router.navigate(["/campaigns"]), 1500);
      },
      error: (e) => {
        this.error = e?.error?.detail || "Failed to save campaign";
        this.loading = false;
      }
    });
  }
  launchCampaign() {
    if (!this.campaign)
      return;
    this.launching = true;
    this.campaignsService.launch(this.campaign.id).subscribe({
      next: () => {
        this.success = "Campaign launched!";
        this.launching = false;
      },
      error: (e) => {
        this.error = e?.error?.detail || "Failed to launch";
        this.launching = false;
      }
    });
  }
  static {
    this.\u0275fac = function CampaignBuilderComponent_Factory(t) {
      return new (t || _CampaignBuilderComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _CampaignBuilderComponent, selectors: [["app-campaign-builder"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 40, vars: 20, consts: [[1, "p-6", "max-w-3xl", "space-y-6"], [1, "flex", "items-center", "gap-3"], ["routerLink", "/campaigns", 1, "text-gray-400", "hover:text-white", "transition-colors"], [1, "material-icons"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm"], ["class", "bg-green-900 bg-opacity-30 border border-green-700 rounded-lg p-3 text-green-300 text-sm", 4, "ngIf"], ["class", "bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-3 text-red-300 text-sm", 4, "ngIf"], [1, "space-y-5", 3, "ngSubmit", "formGroup"], [1, "block", "text-gray-300", "text-sm", "font-medium", "mb-1.5"], ["formControlName", "name", "type", "text", "placeholder", "e.g. Q2 2024 Red Team Exercise", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm"], ["formControlName", "description", "rows", "3", "placeholder", "Describe the campaign objective...", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm", "resize-none"], [1, "text-gray-300", "text-sm", "font-semibold", "mb-3"], ["class", "space-y-2 mb-4", 4, "ngIf"], [1, "bg-gray-750", "border", "border-gray-600", "rounded-lg", "p-4", "space-y-3"], [1, "text-gray-400", "text-xs", "font-medium", "uppercase", "tracking-wide"], [1, "flex", "gap-2"], ["type", "button", 1, "px-3", "py-1.5", "rounded", "text-sm", "text-white", 3, "click"], [4, "ngIf"], [1, "flex", "items-center", "gap-3", "pt-2"], ["type", "submit", "class", "flex items-center gap-2 bg-purple-700 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors", 3, "disabled", 4, "ngIf"], ["type", "button", "class", "flex items-center gap-2 bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors", 3, "disabled", "click", 4, "ngIf"], ["routerLink", "/campaigns", 1, "text-gray-400", "hover:text-white", "text-sm", "font-medium"], [1, "bg-green-900", "bg-opacity-30", "border", "border-green-700", "rounded-lg", "p-3", "text-green-300", "text-sm"], [1, "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded-lg", "p-3", "text-red-300", "text-sm"], [1, "space-y-2", "mb-4"], ["class", "flex items-center justify-between bg-gray-750 border border-gray-700 rounded-lg px-4 py-2.5", 4, "ngFor", "ngForOf"], [1, "flex", "items-center", "justify-between", "bg-gray-750", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5"], [1, "text-sm", "text-gray-300"], ["class", "text-blue-300", 4, "ngIf"], ["class", "text-purple-300", 4, "ngIf"], [1, "text-gray-500", "ml-2"], ["type", "button", 1, "text-red-400", "hover:text-red-300", 3, "click"], [1, "material-icons", "text-lg"], [1, "text-blue-300"], [1, "text-purple-300"], [1, "grid", "grid-cols-2", "gap-3"], [1, "block", "text-gray-400", "text-xs", "mb-1"], ["class", "w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:border-purple-500 text-sm", 3, "ngModel", "ngModelOptions", "ngModelChange", 4, "ngIf"], [1, "w-full", "bg-gray-800", "border", "border-gray-600", "rounded-lg", "px-3", "py-2", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm", 3, "ngModelChange", "ngModel", "ngModelOptions"], [3, "ngValue"], [3, "ngValue", 4, "ngFor", "ngForOf"], ["type", "button", 1, "flex", "items-center", "gap-1", "text-purple-400", "hover:text-purple-300", "text-sm", "mt-1", 3, "click"], [1, "material-icons", "text-sm"], ["type", "submit", 1, "flex", "items-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "disabled:opacity-50", "disabled:cursor-not-allowed", "text-white", "px-6", "py-2.5", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "disabled"], ["type", "button", 1, "flex", "items-center", "gap-2", "bg-green-700", "hover:bg-green-600", "disabled:opacity-50", "text-white", "px-6", "py-2.5", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "click", "disabled"]], template: function CampaignBuilderComponent_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "div", 0)(1, "div", 1)(2, "a", 2)(3, "span", 3);
        \u0275\u0275text(4, "arrow_back");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(5, "div")(6, "h1", 4);
        \u0275\u0275text(7);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(8, "p", 5);
        \u0275\u0275text(9);
        \u0275\u0275elementEnd()()();
        \u0275\u0275template(10, CampaignBuilderComponent_div_10_Template, 2, 1, "div", 6)(11, CampaignBuilderComponent_div_11_Template, 2, 1, "div", 7);
        \u0275\u0275elementStart(12, "form", 8);
        \u0275\u0275listener("ngSubmit", function CampaignBuilderComponent_Template_form_ngSubmit_12_listener() {
          return ctx.onSubmit();
        });
        \u0275\u0275elementStart(13, "div")(14, "label", 9);
        \u0275\u0275text(15, "Campaign Name *");
        \u0275\u0275elementEnd();
        \u0275\u0275element(16, "input", 10);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(17, "div")(18, "label", 9);
        \u0275\u0275text(19, "Description");
        \u0275\u0275elementEnd();
        \u0275\u0275element(20, "textarea", 11);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(21, "div")(22, "h3", 12);
        \u0275\u0275text(23);
        \u0275\u0275elementEnd();
        \u0275\u0275template(24, CampaignBuilderComponent_div_24_Template, 2, 1, "div", 13);
        \u0275\u0275elementStart(25, "div", 14)(26, "h4", 15);
        \u0275\u0275text(27, "Add Item");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(28, "div", 16)(29, "button", 17);
        \u0275\u0275listener("click", function CampaignBuilderComponent_Template_button_click_29_listener() {
          return ctx.addItemType = "scenario";
        });
        \u0275\u0275text(30, "Scenario");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(31, "button", 17);
        \u0275\u0275listener("click", function CampaignBuilderComponent_Template_button_click_31_listener() {
          return ctx.addItemType = "rule";
        });
        \u0275\u0275text(32, "Rule");
        \u0275\u0275elementEnd()();
        \u0275\u0275template(33, CampaignBuilderComponent_ng_container_33_Template, 3, 3, "ng-container", 18);
        \u0275\u0275pipe(34, "async");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(35, "div", 19);
        \u0275\u0275template(36, CampaignBuilderComponent_button_36_Template, 2, 1, "button", 20)(37, CampaignBuilderComponent_button_37_Template, 4, 4, "button", 21);
        \u0275\u0275elementStart(38, "a", 22);
        \u0275\u0275text(39, "Cancel");
        \u0275\u0275elementEnd()()()();
      }
      if (rf & 2) {
        \u0275\u0275advance(7);
        \u0275\u0275textInterpolate(ctx.isEdit ? "Campaign Detail" : "New Campaign");
        \u0275\u0275advance(2);
        \u0275\u0275textInterpolate(ctx.isEdit ? "View and manage campaign" : "Build a new orchestrated campaign");
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.success);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.error);
        \u0275\u0275advance();
        \u0275\u0275property("formGroup", ctx.form);
        \u0275\u0275advance(11);
        \u0275\u0275textInterpolate1("Campaign Items (", ctx.items.length, ")");
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.items.length > 0);
        \u0275\u0275advance(5);
        \u0275\u0275classProp("bg-purple-700", ctx.addItemType === "scenario")("bg-gray-700", ctx.addItemType !== "scenario");
        \u0275\u0275advance(2);
        \u0275\u0275classProp("bg-purple-700", ctx.addItemType === "rule")("bg-gray-700", ctx.addItemType !== "rule");
        \u0275\u0275advance(2);
        \u0275\u0275property("ngIf", \u0275\u0275pipeBind1(34, 18, ctx.scenarios$));
        \u0275\u0275advance(3);
        \u0275\u0275property("ngIf", !ctx.isEdit);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.isEdit && (ctx.campaign == null ? null : ctx.campaign.status) === "draft");
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, AsyncPipe, ReactiveFormsModule, \u0275NgNoValidate, NgSelectOption, \u0275NgSelectMultipleOption, DefaultValueAccessor, SelectControlValueAccessor, NgControlStatus, NgControlStatusGroup, FormGroupDirective, FormControlName, FormsModule, NgModel, RouterModule, RouterLink], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(CampaignBuilderComponent, { className: "CampaignBuilderComponent", filePath: "src\\app\\pages\\campaigns\\campaign-builder\\campaign-builder.component.ts", lineNumber: 22 });
})();
export {
  CampaignBuilderComponent
};
//# sourceMappingURL=chunk-77BYHMHT.js.map
