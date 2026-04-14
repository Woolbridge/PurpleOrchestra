import {
  HttpClient,
  HttpParams,
  inject,
  ɵɵdefineInjectable
} from "./chunk-2ETGY2NS.js";

// src/environments/environment.ts
var environment = {
  production: false,
  apiUrl: "http://localhost:8000"
};

// src/app/core/services/api.service.ts
var ApiService = class _ApiService {
  constructor() {
    this.http = inject(HttpClient);
    this.baseUrl = environment.apiUrl;
  }
  get(path, params) {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        httpParams = httpParams.set(k, String(v));
      });
    }
    return this.http.get(`${this.baseUrl}${path}`, { params: httpParams });
  }
  post(path, body) {
    return this.http.post(`${this.baseUrl}${path}`, body);
  }
  put(path, body) {
    return this.http.put(`${this.baseUrl}${path}`, body);
  }
  delete(path) {
    return this.http.delete(`${this.baseUrl}${path}`);
  }
  static {
    this.\u0275fac = function ApiService_Factory(t) {
      return new (t || _ApiService)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _ApiService, factory: _ApiService.\u0275fac, providedIn: "root" });
  }
};

export {
  ApiService
};
//# sourceMappingURL=chunk-FSMHVVV4.js.map
