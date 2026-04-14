import {
  TargetsService
} from "./chunk-3YFA6EHO.js";
import {
  CheckboxControlValueAccessor,
  DefaultValueAccessor,
  FormBuilder,
  FormControlName,
  FormGroupDirective,
  NgControlStatus,
  NgControlStatusGroup,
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
  CommonModule,
  NgForOf,
  NgIf,
  Router,
  RouterLink,
  RouterModule,
  inject,
  ɵsetClassDebugInfo,
  ɵɵStandaloneFeature,
  ɵɵadvance,
  ɵɵclassProp,
  ɵɵdefineComponent,
  ɵɵelement,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵproperty,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵtemplate,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1
} from "./chunk-2ETGY2NS.js";

// src/app/pages/targets/target-form/target-form.component.ts
function TargetFormComponent_div_10_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 27);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx_r0.error, " ");
  }
}
function TargetFormComponent_div_16_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 28);
    \u0275\u0275text(1, "Name is required (min 2 chars)");
    \u0275\u0275elementEnd();
  }
}
function TargetFormComponent_button_41_Template(rf, ctx) {
  if (rf & 1) {
    const _r2 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 29);
    \u0275\u0275listener("click", function TargetFormComponent_button_41_Template_button_click_0_listener() {
      const feature_r3 = \u0275\u0275restoreView(_r2).$implicit;
      const ctx_r0 = \u0275\u0275nextContext();
      return \u0275\u0275resetView(ctx_r0.toggleFeature(feature_r3));
    });
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const feature_r3 = ctx.$implicit;
    const ctx_r0 = \u0275\u0275nextContext();
    \u0275\u0275classProp("bg-purple-700", ctx_r0.isFeatureSelected(feature_r3))("border-purple-500", ctx_r0.isFeatureSelected(feature_r3))("text-white", ctx_r0.isFeatureSelected(feature_r3))("bg-gray-800", !ctx_r0.isFeatureSelected(feature_r3))("border-gray-600", !ctx_r0.isFeatureSelected(feature_r3))("text-gray-400", !ctx_r0.isFeatureSelected(feature_r3));
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", feature_r3, " ");
  }
}
function TargetFormComponent_span_48_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span", 30);
    \u0275\u0275text(1, "refresh");
    \u0275\u0275elementEnd();
  }
}
var AVAILABLE_FEATURES = [
  "powershell",
  "cmd",
  "bash",
  "python",
  "mimikatz",
  "sysinternals",
  "atomic-red-team",
  "caldera",
  "kali-tools",
  "network-access"
];
var TargetFormComponent = class _TargetFormComponent {
  constructor() {
    this.fb = inject(FormBuilder);
    this.targetsService = inject(TargetsService);
    this.router = inject(Router);
    this.route = inject(ActivatedRoute);
    this.isEdit = false;
    this.targetId = null;
    this.loading = false;
    this.error = "";
    this.availableFeatures = AVAILABLE_FEATURES;
  }
  ngOnInit() {
    this.form = this.fb.group({
      name: ["", [Validators.required, Validators.minLength(2)]],
      ip: ["", [Validators.required]],
      platform: ["windows", Validators.required],
      wazuh_agent_name: [""],
      caldera_paw: [""],
      is_active: [true],
      features: this.fb.array([])
    });
    const id = this.route.snapshot.paramMap.get("id");
    if (id) {
      this.isEdit = true;
      this.targetId = Number(id);
      this.targetsService.getById(this.targetId).subscribe({
        next: (target) => {
          this.form.patchValue(target);
          const featuresArray = this.form.get("features");
          featuresArray.clear();
          (target.features || []).forEach((f) => {
            featuresArray.push(this.fb.control(f));
          });
        },
        error: () => {
          this.error = "Failed to load target";
        }
      });
    }
  }
  get featuresArray() {
    return this.form.get("features");
  }
  isFeatureSelected(feature) {
    return this.featuresArray.value.includes(feature);
  }
  toggleFeature(feature) {
    const features = this.featuresArray;
    const idx = features.value.indexOf(feature);
    if (idx >= 0) {
      features.removeAt(idx);
    } else {
      features.push(this.fb.control(feature));
    }
  }
  onSubmit() {
    if (this.form.invalid)
      return;
    this.loading = true;
    this.error = "";
    const data = this.form.value;
    const obs = this.isEdit && this.targetId ? this.targetsService.update(this.targetId, data) : this.targetsService.create(data);
    obs.subscribe({
      next: () => this.router.navigate(["/targets"]),
      error: (e) => {
        this.error = e?.error?.detail || "Failed to save target";
        this.loading = false;
      }
    });
  }
  static {
    this.\u0275fac = function TargetFormComponent_Factory(t) {
      return new (t || _TargetFormComponent)();
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _TargetFormComponent, selectors: [["app-target-form"]], standalone: true, features: [\u0275\u0275StandaloneFeature], decls: 52, vars: 9, consts: [[1, "p-6", "max-w-2xl"], [1, "flex", "items-center", "gap-3", "mb-6"], ["routerLink", "/targets", 1, "text-gray-400", "hover:text-white", "transition-colors"], [1, "material-icons"], [1, "text-2xl", "font-bold", "text-white"], [1, "text-gray-400", "text-sm"], ["class", "mb-4 bg-red-900 bg-opacity-30 border border-red-700 rounded-lg p-4 text-red-300 text-sm", 4, "ngIf"], [1, "space-y-5", 3, "ngSubmit", "formGroup"], [1, "block", "text-gray-300", "text-sm", "font-medium", "mb-1.5"], ["formControlName", "name", "type", "text", "placeholder", "e.g. Win10-Lab-01", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm"], ["class", "text-red-400 text-xs mt-1", 4, "ngIf"], ["formControlName", "ip", "type", "text", "placeholder", "e.g. 192.168.1.100", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm", "font-mono"], ["formControlName", "platform", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "focus:outline-none", "focus:border-purple-500", "text-sm"], ["value", "windows"], ["value", "linux"], ["formControlName", "wazuh_agent_name", "type", "text", "placeholder", "e.g. WIN10-AGENT", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm"], ["formControlName", "caldera_paw", "type", "text", "placeholder", "e.g. a1b2c3d4", 1, "w-full", "bg-gray-800", "border", "border-gray-700", "rounded-lg", "px-4", "py-2.5", "text-gray-100", "placeholder-gray-500", "focus:outline-none", "focus:border-purple-500", "text-sm", "font-mono"], [1, "block", "text-gray-300", "text-sm", "font-medium", "mb-2"], [1, "flex", "flex-wrap", "gap-2"], ["type", "button", "class", "px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors", 3, "bg-purple-700", "border-purple-500", "text-white", "bg-gray-800", "border-gray-600", "text-gray-400", "click", 4, "ngFor", "ngForOf"], [1, "flex", "items-center", "gap-3"], ["formControlName", "is_active", "type", "checkbox", "id", "is_active", 1, "w-4", "h-4", "rounded", "border-gray-600", "bg-gray-800", "text-purple-600"], ["for", "is_active", 1, "text-gray-300", "text-sm"], [1, "flex", "items-center", "gap-3", "pt-2"], ["type", "submit", 1, "flex", "items-center", "gap-2", "bg-purple-700", "hover:bg-purple-600", "disabled:opacity-50", "disabled:cursor-not-allowed", "text-white", "px-6", "py-2.5", "rounded-lg", "text-sm", "font-medium", "transition-colors", 3, "disabled"], ["class", "material-icons text-sm", 4, "ngIf"], ["routerLink", "/targets", 1, "text-gray-400", "hover:text-white", "text-sm", "font-medium", "transition-colors"], [1, "mb-4", "bg-red-900", "bg-opacity-30", "border", "border-red-700", "rounded-lg", "p-4", "text-red-300", "text-sm"], [1, "text-red-400", "text-xs", "mt-1"], ["type", "button", 1, "px-3", "py-1.5", "rounded-lg", "border", "text-xs", "font-medium", "transition-colors", 3, "click"], [1, "material-icons", "text-sm"]], template: function TargetFormComponent_Template(rf, ctx) {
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
        \u0275\u0275template(10, TargetFormComponent_div_10_Template, 2, 1, "div", 6);
        \u0275\u0275elementStart(11, "form", 7);
        \u0275\u0275listener("ngSubmit", function TargetFormComponent_Template_form_ngSubmit_11_listener() {
          return ctx.onSubmit();
        });
        \u0275\u0275elementStart(12, "div")(13, "label", 8);
        \u0275\u0275text(14, "Name *");
        \u0275\u0275elementEnd();
        \u0275\u0275element(15, "input", 9);
        \u0275\u0275template(16, TargetFormComponent_div_16_Template, 2, 0, "div", 10);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(17, "div")(18, "label", 8);
        \u0275\u0275text(19, "IP Address *");
        \u0275\u0275elementEnd();
        \u0275\u0275element(20, "input", 11);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(21, "div")(22, "label", 8);
        \u0275\u0275text(23, "Platform *");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(24, "select", 12)(25, "option", 13);
        \u0275\u0275text(26, "Windows");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(27, "option", 14);
        \u0275\u0275text(28, "Linux");
        \u0275\u0275elementEnd()()();
        \u0275\u0275elementStart(29, "div")(30, "label", 8);
        \u0275\u0275text(31, "Wazuh Agent Name");
        \u0275\u0275elementEnd();
        \u0275\u0275element(32, "input", 15);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(33, "div")(34, "label", 8);
        \u0275\u0275text(35, "Caldera PAW ID");
        \u0275\u0275elementEnd();
        \u0275\u0275element(36, "input", 16);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(37, "div")(38, "label", 17);
        \u0275\u0275text(39, "Features");
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(40, "div", 18);
        \u0275\u0275template(41, TargetFormComponent_button_41_Template, 2, 13, "button", 19);
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(42, "div", 20);
        \u0275\u0275element(43, "input", 21);
        \u0275\u0275elementStart(44, "label", 22);
        \u0275\u0275text(45, "Active");
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(46, "div", 23)(47, "button", 24);
        \u0275\u0275template(48, TargetFormComponent_span_48_Template, 2, 0, "span", 25);
        \u0275\u0275text(49);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(50, "a", 26);
        \u0275\u0275text(51, " Cancel ");
        \u0275\u0275elementEnd()()()();
      }
      if (rf & 2) {
        let tmp_4_0;
        \u0275\u0275advance(7);
        \u0275\u0275textInterpolate(ctx.isEdit ? "Edit Target" : "Add Target");
        \u0275\u0275advance(2);
        \u0275\u0275textInterpolate(ctx.isEdit ? "Update target configuration" : "Register a new test target machine");
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.error);
        \u0275\u0275advance();
        \u0275\u0275property("formGroup", ctx.form);
        \u0275\u0275advance(5);
        \u0275\u0275property("ngIf", ((tmp_4_0 = ctx.form.get("name")) == null ? null : tmp_4_0.invalid) && ((tmp_4_0 = ctx.form.get("name")) == null ? null : tmp_4_0.touched));
        \u0275\u0275advance(25);
        \u0275\u0275property("ngForOf", ctx.availableFeatures);
        \u0275\u0275advance(6);
        \u0275\u0275property("disabled", ctx.form.invalid || ctx.loading);
        \u0275\u0275advance();
        \u0275\u0275property("ngIf", ctx.loading);
        \u0275\u0275advance();
        \u0275\u0275textInterpolate1(" ", ctx.isEdit ? "Update Target" : "Create Target", " ");
      }
    }, dependencies: [CommonModule, NgForOf, NgIf, ReactiveFormsModule, \u0275NgNoValidate, NgSelectOption, \u0275NgSelectMultipleOption, DefaultValueAccessor, CheckboxControlValueAccessor, SelectControlValueAccessor, NgControlStatus, NgControlStatusGroup, FormGroupDirective, FormControlName, RouterModule, RouterLink], encapsulation: 2 });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(TargetFormComponent, { className: "TargetFormComponent", filePath: "src\\app\\pages\\targets\\target-form\\target-form.component.ts", lineNumber: 18 });
})();
export {
  TargetFormComponent
};
//# sourceMappingURL=chunk-2OVEBYT7.js.map
