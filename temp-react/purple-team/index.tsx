/**
 * PurpleTeamRoutes — drop-in React Router subtree for HiveCore integration.
 *
 * USAGE IN HIVECORE:
 *   1. Copy the entire /temp-react/purple-team/ directory into your project.
 *   2. Call setBase('https://<your-purple-team-server>') before mounting, e.g.:
 *        import { setBase } from './purple-team/api';
 *        setBase(process.env.REACT_APP_PURPLE_TEAM_API_URL);
 *   3. Add this inside your Router (use `path="purple-team/*"` or any prefix):
 *        <Route path="purple-team/*" element={<PurpleTeamRoutes />} />
 *   4. Link to "/purple-team" from your sidebar using the nav items below.
 *
 * SIDEBAR NAV ITEMS (add to your HiveCore sidebar config):
 *   { label: 'Purple Team',  route: '/purple-team',            icon: 'security'   }
 *   { label: 'Dashboard',    route: '/purple-team/dashboard',  icon: 'dashboard'  }
 *   { label: 'Rules',        route: '/purple-team/rules',      icon: 'rule'       }
 *   { label: 'Targets',      route: '/purple-team/targets',    icon: 'computer'   }
 *   { label: 'Runs',         route: '/purple-team/runs',       icon: 'play_arrow' }
 *   { label: 'Campaigns',    route: '/purple-team/campaigns',  icon: 'campaign'   }
 *   { label: 'KPIs',         route: '/purple-team/kpis',       icon: 'bar_chart'  }
 *   { label: 'Coverage',     route: '/purple-team/coverage',   icon: 'map'        }
 *   { label: 'Monitor',      route: '/purple-team/monitor',    icon: 'monitor'    }
 *   { label: 'Review Queue', route: '/purple-team/review',     icon: 'rate_review'}
 *   { label: 'Orchestrator', route: '/purple-team/orchestrator',icon: 'smart_toy' }
 *
 * DEPENDENCIES:
 *   react, react-dom, react-router-dom (v6)
 *   No other external UI dependencies — uses HiveCore CSS custom properties.
 */

import { Routes, Route, Navigate } from 'react-router-dom';

import Dashboard    from './pages/Dashboard';
import Rules        from './pages/Rules';
import RuleDetail   from './pages/RuleDetail';
import Targets      from './pages/Targets';
import RunsList     from './pages/RunsList';
import RunDetail    from './pages/RunDetail';
import Campaigns    from './pages/Campaigns';
import CampaignBuilder from './pages/CampaignBuilder';
import KPIs         from './pages/KPIs';
import Coverage     from './pages/Coverage';
import Monitor      from './pages/Monitor';
import ReviewQueue  from './pages/ReviewQueue';
import Orchestrator from './pages/Orchestrator';

export { setBase, getBase } from './api';

export default function PurpleTeamRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard"    element={<Dashboard />} />

      <Route path="rules"        element={<Rules />} />
      <Route path="rules/:id"    element={<RuleDetail />} />

      <Route path="targets"      element={<Targets />} />

      <Route path="runs"         element={<RunsList />} />
      <Route path="runs/:id"     element={<RunDetail />} />

      <Route path="campaigns"    element={<Campaigns />} />
      <Route path="campaigns/:id" element={<CampaignBuilder />} />

      <Route path="kpis"         element={<KPIs />} />
      <Route path="coverage"     element={<Coverage />} />
      <Route path="monitor"      element={<Monitor />} />
      <Route path="review"       element={<ReviewQueue />} />
      <Route path="orchestrator" element={<Orchestrator />} />

      <Route path="*"            element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}
