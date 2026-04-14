import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/rules.service.ts
var RulesService = class _RulesService {
  constructor() {
    this.api = inject(ApiService);
  }
  getAll() {
    return this.api.get("/api/rules");
  }
  getById(id) {
    return this.api.get(`/api/rules/${id}`);
  }
  create(rule) {
    return this.api.post("/api/rules", rule);
  }
  update(id, rule) {
    return this.api.put(`/api/rules/${id}`, rule);
  }
  static {
    this.\u0275fac = function RulesService_Factory(t) {
      return new (t || _RulesService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _RulesService, factory: _RulesService.\u0275fac, providedIn: "root" });
  }
};

export {
  RulesService
};
//# sourceMappingURL=chunk-VWNOTYHH.js.map
