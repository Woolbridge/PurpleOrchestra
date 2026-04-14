import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/scenarios.service.ts
var ScenariosService = class _ScenariosService {
  constructor() {
    this.api = inject(ApiService);
  }
  getAll() {
    return this.api.get("/api/scenarios");
  }
  getById(id) {
    return this.api.get(`/api/scenarios/${id}`);
  }
  create(scenario) {
    return this.api.post("/api/scenarios", scenario);
  }
  update(id, scenario) {
    return this.api.put(`/api/scenarios/${id}`, scenario);
  }
  static {
    this.\u0275fac = function ScenariosService_Factory(t) {
      return new (t || _ScenariosService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _ScenariosService, factory: _ScenariosService.\u0275fac, providedIn: "root" });
  }
};

export {
  ScenariosService
};
//# sourceMappingURL=chunk-NOHSI3WQ.js.map
