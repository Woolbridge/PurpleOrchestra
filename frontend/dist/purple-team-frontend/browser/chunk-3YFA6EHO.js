import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/targets.service.ts
var TargetsService = class _TargetsService {
  constructor() {
    this.api = inject(ApiService);
  }
  getAll() {
    return this.api.get("/api/targets");
  }
  getById(id) {
    return this.api.get(`/api/targets/${id}`);
  }
  create(target) {
    return this.api.post("/api/targets", target);
  }
  update(id, target) {
    return this.api.put(`/api/targets/${id}`, target);
  }
  getReadiness() {
    return this.api.get("/api/targets/readiness");
  }
  static {
    this.\u0275fac = function TargetsService_Factory(t) {
      return new (t || _TargetsService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _TargetsService, factory: _TargetsService.\u0275fac, providedIn: "root" });
  }
};

export {
  TargetsService
};
//# sourceMappingURL=chunk-3YFA6EHO.js.map
