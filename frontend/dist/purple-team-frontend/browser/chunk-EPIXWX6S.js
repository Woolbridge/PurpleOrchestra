import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/kpis.service.ts
var KpisService = class _KpisService {
  constructor() {
    this.api = inject(ApiService);
  }
  getOverview() {
    return this.api.get("/api/kpis/overview");
  }
  getRuleKpis() {
    return this.api.get("/api/kpis/rules");
  }
  getTechniqueKpis() {
    return this.api.get("/api/kpis/techniques");
  }
  static {
    this.\u0275fac = function KpisService_Factory(t) {
      return new (t || _KpisService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _KpisService, factory: _KpisService.\u0275fac, providedIn: "root" });
  }
};

export {
  KpisService
};
//# sourceMappingURL=chunk-EPIXWX6S.js.map
