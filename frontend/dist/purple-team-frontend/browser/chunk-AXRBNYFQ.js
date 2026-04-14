import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/runs.service.ts
var RunsService = class _RunsService {
  constructor() {
    this.api = inject(ApiService);
  }
  getAll() {
    return this.api.get("/api/runs");
  }
  getById(id) {
    return this.api.get(`/api/runs/${id}`);
  }
  runScenario(scenarioId, targetId) {
    return this.api.post(`/api/runs/scenario/${scenarioId}/target/${targetId}`, {});
  }
  runRule(ruleId, targetId) {
    return this.api.post(`/api/runs/rule/${ruleId}/target/${targetId}`, {});
  }
  static {
    this.\u0275fac = function RunsService_Factory(t) {
      return new (t || _RunsService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _RunsService, factory: _RunsService.\u0275fac, providedIn: "root" });
  }
};

export {
  RunsService
};
//# sourceMappingURL=chunk-AXRBNYFQ.js.map
