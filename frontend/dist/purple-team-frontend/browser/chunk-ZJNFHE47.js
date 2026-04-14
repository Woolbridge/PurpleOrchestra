import {
  ApiService
} from "./chunk-FSMHVVV4.js";
import {
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/app/core/services/campaigns.service.ts
var CampaignsService = class _CampaignsService {
  constructor() {
    this.api = inject(ApiService);
  }
  getAll() {
    return this.api.get("/api/campaigns");
  }
  getById(id) {
    return this.api.get(`/api/campaigns/${id}`);
  }
  create(campaign) {
    return this.api.post("/api/campaigns", campaign);
  }
  launch(campaignId) {
    return this.api.post(`/api/campaigns/${campaignId}/run`, {});
  }
  static {
    this.\u0275fac = function CampaignsService_Factory(t) {
      return new (t || _CampaignsService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _CampaignsService, factory: _CampaignsService.\u0275fac, providedIn: "root" });
  }
};

export {
  CampaignsService
};
//# sourceMappingURL=chunk-ZJNFHE47.js.map
