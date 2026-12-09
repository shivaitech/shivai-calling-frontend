import { useState, useEffect, useRef, Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { AgentProvider } from "./contexts/AgentContext";
import { TenantPermissionsProvider } from "./permissions/TenantPermissionsContext";
import { TenantViewProvider } from "./permissions/TenantViewContext";
import TenantViewBanner from "./components/TenantViewBanner";
import ScrollToTop from "./components/ScrollToTop";
import PlanLimitDialog from "./ClientDashboard/Billing/PlanLimitDialog";
import { getCardSubdomain } from "./utils/cardSubdomain";
import PublicRoute from "./components/PublicRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import PermissionRoute from "./components/PermissionRoute";
import HomeRedirect from "./components/HomeRedirect";
import DbcGate from "./components/DbcGate";
import GoogleCallback from "./components/GoogleCallback";
import { saveLastRoute } from "./utils/homeRoute";
import { DIGITAL_CARD_CREATE, DIGITAL_CARD_HOME } from "./pages/digitalCardRoutes";
import { LEGAL_PATHS } from "./legal/company";
import { SEO_PAGES } from "./pages/Website/seo/seoPageRoutes";

const LEGAL_ALIASES = ["/privacy", "/privacy-policy", "/terms", "/cookies", "/grievance"];

// Lazy-load orb so it is NOT in the main bundle critical path
const OrbFallback = lazy(() =>
  import("react-ai-orb").then(({ Orb, oceanDepthsPreset }) => ({
    default: function OrbFallbackInner() {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700">
          <div className="scale-50">
            <Orb {...oceanDepthsPreset} />
          </div>
          <p className="text-slate-700 dark:text-slate-300 text-xs font-small relative -top-2">
            callshivai.com
          </p>
        </div>
      );
    },
  }))
);

const Landing = lazy(() => import("./pages/Website/Landing"));
const Pricing = lazy(() => import("./pages/Website/PricingPage"));
const FAQPage = lazy(() => import("./pages/Website/FAQPage"));
const SolutionsPage = lazy(() => import("./pages/Website/SolutionsPage"));
const SeoPage = lazy(() => import("./pages/Website/seo/SeoPage"));
const LegalPage = lazy(() => import("./pages/Legal/LegalPage"));
const CookieConsent = lazy(() => import("./components/CookieConsent"));
const Sidebar = lazy(() => import("./components/Sidebar"));
const TopBar = lazy(() => import("./components/TopBar"));
const Overview = lazy(() => import("./ClientDashboard/Dashboard/Overview"));
const DashboardEntry = lazy(() => import("./components/DashboardEntry"));
const AgentManagement = lazy(() => import("./ClientDashboard/Employees/AgentManagement"));
const CreateAgent = lazy(() => import("./ClientDashboard/Employees/CreateAgent"));
const EditAgent = lazy(() => import("./ClientDashboard/Employees/EditAgent"));
const Training = lazy(() => import("./ClientDashboard/Training/Training"));
const Workflows = lazy(() => import("./ClientDashboard/Workflows/Workflows"));
const CallSetup = lazy(() => import("./ClientDashboard/Workflows/CallSetup"));
const CommandCenter = lazy(() => import("./ClientDashboard/CommandCenter/CommandCenter"));
const Staff = lazy(() => import("./ClientDashboard/Staff/Staff"));
const Marketplace = lazy(() => import("./ClientDashboard/Marketplace/Marketplace"));
const AppDetail = lazy(() => import("./ClientDashboard/Marketplace/AppDetail"));
const CheckoutSuccess = lazy(() => import("./ClientDashboard/Billing/CheckoutSuccess"));
const CheckoutFailed = lazy(() => import("./ClientDashboard/Billing/CheckoutFailed"));
const WebsitePreview = lazy(() => import("./pages/WebsitePreview"));
const AppWorkspace = lazy(() => import("./pages/AppWorkspace"));
const CampaignDetail = lazy(() => import("./ClientDashboard/Workflows/CampaignDetail"));
const ContactCallHistory = lazy(() => import("./ClientDashboard/Workflows/ContactCallHistory"));
const Analytics = lazy(() => import("./ClientDashboard/Analytics/Analytics"));
const Monitoring = lazy(() => import("./ClientDashboard/Monitoring/Monitoring"));
const Billing = lazy(() => import("./ClientDashboard/Billing/Billing"));
const Settings = lazy(() => import("./ClientDashboard/Settings/Settings"));
const GoogleSheetsManager = lazy(() => import("./ClientDashboard/GoogleSheets/GoogleSheetsManager"));
const GoogleSheetView = lazy(() => import("./ClientDashboard/GoogleSheets/GoogleSheetView"));
const ZohoManager = lazy(() => import("./ClientDashboard/Zoho/ZohoManager"));
const GoogleCalendarManager = lazy(() => import("./ClientDashboard/Zoho/GoogleCalendarManager"));
const SubTenantsList = lazy(() => import("./ClientDashboard/SubTenants/SubTenantsList"));
const SubTenantDetail = lazy(() => import("./ClientDashboard/SubTenants/SubTenantDetail"));
const SubTenantAgentViewPage = lazy(() => import("./ClientDashboard/SubTenants/SubTenantAgentViewPage"));
const SubTenantEditAgentPage = lazy(() => import("./ClientDashboard/SubTenants/SubTenantEditAgentPage"));
const InviteAcceptPage = lazy(() => import("./pages/InviteAcceptPage"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const AgentPublicPage = lazy(() => import("./pages/AgentPublicPage"));
const DoctorCalendarPublicPage = lazy(() => import("./pages/DoctorCalendarPublicPage"));
const DoctorCalendarPWALauncher = lazy(() => import("./pages/DoctorCalendarPWALauncher"));
const StaffPortalPage = lazy(() => import("./pages/StaffPortalPage"));
const DigitalCardPublicPage = lazy(() => import("./pages/DigitalCardPublicPage"));
const DigitalCardInvitePage = lazy(() => import("./pages/DigitalCardInvitePage"));
const DigitalCardCreatePage = lazy(() => import("./pages/DigitalCardCreatePage"));

function LoadingFallback() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700">
        <p className="text-slate-700 dark:text-slate-300 text-xs">callshivai.com</p>
      </div>
    }>
      <OrbFallback />
    </Suspense>
  );
}

/**
 * /app/:appId — auth required. Signed-out visitors to the Digital Card app are
 * sent to its shareable sign-up page (DIGITAL_CARD_HOME) instead of the generic
 * landing page, so a shared workspace link still leads to sign up → install.
 */
/** Redirect that keeps ?query (e.g. ?step=review after a Google sign-in round trip). */
function RedirectKeepingQuery({ to }: { to: string }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search}`} replace />;
}

function AppWorkspaceRoute() {
  const { appId } = useParams<{ appId: string }>();
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <LoadingFallback />;
  if (!isAuthenticated && appId === "digital-card") return <Navigate to={DIGITAL_CARD_HOME} replace />;
  return (
    <ProtectedRoute>
      <AppWorkspace />
    </ProtectedRoute>
  );
}

function AppContent() {
  const { branding } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const isLandingPage =
    location.pathname === "/landing" || location.pathname === "/";
  const isAuthCallback = location.pathname === "/auth/google/callback";
  const isResetPassword = location.pathname.startsWith("/reset-password");
  const isAgentPublicPage = location.pathname.startsWith("/MyAIEmployee");
  const isDoctorCalendarPage = location.pathname.startsWith("/doctor-calendar");
  const isWebsitePreview = location.pathname.startsWith("/website-preview");
  // Shared digital business card — public, no auth, no chrome.
  const isDigitalCardPage = location.pathname.startsWith("/card/");
  // Shareable entry for the Digital Card app — sign up / sign in, then the install page.
  const isDigitalCardInvite = [DIGITAL_CARD_HOME, "/digital-card"].some(
    (p) => location.pathname === p || location.pathname.startsWith(`${p}/`),
  );
  // Standalone app workspace — auth-protected but rendered without dashboard chrome.
  const isAppWorkspace = location.pathname.startsWith("/app/");
  // Public marketing pages — SEO-indexable, no dashboard chrome, no auth required.
  const isMarketingPage =
    location.pathname === "/pricing" ||
    location.pathname === "/faq" ||
    location.pathname === "/solutions" ||
    // Legal pages (DPDP Act notices) — public, readable signed in or out.
    location.pathname.startsWith("/legal") ||
    LEGAL_ALIASES.includes(location.pathname);
  // Sub-tenant invite-accept — public, pre-auth (spec §9).
  const isInviteAcceptPage = location.pathname.startsWith("/invite/");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (
      isLandingPage ||
      isAuthCallback ||
      isResetPassword ||
      isAgentPublicPage ||
      isDoctorCalendarPage ||
      isWebsitePreview ||
      isDigitalCardPage ||
      isDigitalCardInvite ||
      isAppWorkspace ||
      isMarketingPage ||
      isInviteAcceptPage
    ) {
      return;
    }
    saveLastRoute(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search, isLandingPage, isAuthCallback, isResetPassword, isAgentPublicPage, isDoctorCalendarPage, isWebsitePreview, isDigitalCardPage, isDigitalCardInvite, isAppWorkspace, isMarketingPage, isInviteAcceptPage]);

  // <slug>.callshivai.com → that business card (the whole site is just the card)
  const cardSubdomain = getCardSubdomain();
  if (cardSubdomain) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <DigitalCardPublicPage slug={cardSubdomain} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-dvh">
      {isLandingPage || isAuthCallback || isResetPassword || isAgentPublicPage || isDoctorCalendarPage || isWebsitePreview || isDigitalCardPage || isDigitalCardInvite || isAppWorkspace || isMarketingPage || isInviteAcceptPage ? (
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <PublicRoute>
                  <Landing />
                </PublicRoute>
              }
            />
            <Route
              path="/landing"
              element={
                <PublicRoute>
                  <Landing />
                </PublicRoute>
              }
            />
            <Route
              path="/reset-password"
              element={
                <PublicRoute>
                  <ResetPassword />
                </PublicRoute>
              }
            />
            <Route path="/auth/google/callback" element={<GoogleCallback />} />

            {/* Public agent test page - no auth required */}
            <Route path="/MyAIEmployee/:agentId" element={<AgentPublicPage />} />

            {/* Doctor personal calendar PWA — launcher + per-doctor calendar */}
            <Route path="/doctor-calendar" element={<DoctorCalendarPWALauncher />} />
            <Route path="/doctor-calendar/:staffId" element={<DoctorCalendarPublicPage />} />

            {/* Support CRM staff mini-app — shared per-staff workspace (public) */}
            <Route path="/staff-portal/:staffId" element={<StaffPortalPage />} />

            {/* Public digital business card - no auth required */}
            <Route path="/card/:code" element={<DigitalCardPublicPage />} />
            <Route path={DIGITAL_CARD_HOME} element={<DigitalCardInvitePage />} />
            <Route path={DIGITAL_CARD_CREATE} element={<DigitalCardCreatePage />} />
            {/* Old addresses — already shared, so keep them working */}
            <Route path="/digital-card" element={<RedirectKeepingQuery to={DIGITAL_CARD_HOME} />} />
            <Route path="/digital-card/create" element={<RedirectKeepingQuery to={DIGITAL_CARD_CREATE} />} />

            {/* Website preview - no auth required, opens in new tab */}
            <Route path="/website-preview" element={<WebsitePreview />} />

            {/* Public marketing pages — dedicated routes for SEO/AI-answer indexing */}
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/solutions" element={<SolutionsPage />} />
            {/* Feature + comparison pages (one template, content in pages/Website/seo) */}
            {SEO_PAGES.map((p) => (
              <Route key={p.path} path={p.path} element={<SeoPage />} />
            ))}

            {/* Legal: Privacy Notice, Terms, Cookies, DPA, Calling rules, Grievance Redressal */}
            <Route path="/legal" element={<Navigate to={LEGAL_PATHS.privacy} replace />} />
            <Route path="/legal/:doc" element={<LegalPage />} />
            <Route path="/privacy" element={<Navigate to={LEGAL_PATHS.privacy} replace />} />
            <Route path="/privacy-policy" element={<Navigate to={LEGAL_PATHS.privacy} replace />} />
            <Route path="/terms" element={<Navigate to={LEGAL_PATHS.terms} replace />} />
            <Route path="/cookies" element={<Navigate to={LEGAL_PATHS.cookies} replace />} />
            <Route path="/grievance" element={<Navigate to={LEGAL_PATHS.grievance} replace />} />

            {/* Sub-tenant invite-accept — public, pre-auth (spec §9) */}
            <Route path="/invite/:slug/:token" element={<InviteAcceptPage />} />

            {/* Standalone app workspace — auth required, opens in new tab, no dashboard chrome */}
            <Route
              path="/app/:appId"
              element={
                <AppWorkspaceRoute />
              }
            />

            {/* Catch all other public routes and redirect to landing */}
            <Route path="*" element={<Navigate to="/landing" replace />} />

            {/* Redirect routes to home */}
            <Route
              path="/ai-calling-app"
              element={<Navigate to="/landing" replace />}
            />
            <Route
              path="/voice-assistant"
              element={<Navigate to="/landing" replace />}
            />
            <Route path="/about" element={<Navigate to="/landing" replace />} />
            <Route path="/contact" element={<Navigate to="/landing" replace />} />
          </Routes>
        </Suspense>
      ) : (
        <ProtectedRoute>
          <Suspense fallback={<LoadingFallback />}>
            <div
              className="bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 transition-colors duration-300 min-h-dvh"
              style={
                branding?.backgroundColor
                  ? {
                      backgroundColor: 'var(--tenant-bg)',
                      backgroundImage: 'var(--tenant-bg-texture)',
                      backgroundSize: 'var(--tenant-bg-texture-size)',
                    }
                  : undefined
              }
            >
              <TenantViewBanner />
              <div className="flex">
                <Sidebar
                  isOpen={sidebarOpen}
                  onClose={() => setSidebarOpen(false)}
                  setCollapsed={setCollapsed}
                />
                <div
                  className={`flex-1 min-w-0 relative ${
                    collapsed
                      ? "ml-0 lg:ml-14 pl-0 lg:pl-2"
                      : "ml-0 lg:ml-64 pl-2 lg:pl-8"
                  }`}
                >
                  <TopBar onMenuClick={() => setSidebarOpen(true)} />
                  <main className="px-4 sm:px-6 lg:px-6 py-2 lg:py-6 pt-16 sm:pt-[70px] lg:pt-[105px] pl-2 min-w-0 max-w-full overflow-hidden">
                    {/* Digital Business Card accounts: card app only (see dbcAccess.ts). */}
                    <DbcGate>
                    <Routes>
                      <Route path="/dashboard" element={<DashboardEntry />} />
                      <Route
                        path="/agents"
                        element={<PermissionRoute requires="module:employees"><AgentManagement key="list" /></PermissionRoute>}
                      />
                      <Route
                        path="/agents/create"
                        element={<PermissionRoute requires="module:employees.page:list.action:create"><CreateAgent /></PermissionRoute>}
                      />
                      <Route path="/agents/:id" element={<PermissionRoute requires="module:employees"><AgentManagement /></PermissionRoute>} />
                      <Route
                        path="/agents/:id/edit"
                        element={<PermissionRoute requires="module:employees.page:edit-agent"><EditAgent /></PermissionRoute>}
                      />
                      <Route path="/agents/:id/train" element={<PermissionRoute requires="module:employees.page:training"><Training /></PermissionRoute>} />
                      <Route path="/training" element={<PermissionRoute requires="module:employees.page:training"><Training /></PermissionRoute>} />
                      <Route path="/call-setup" element={<PermissionRoute requires="module:call-setup"><CallSetup /></PermissionRoute>} />
                      <Route path="/command-center" element={<PermissionRoute requires="module:command-center"><CommandCenter /></PermissionRoute>} />
                      <Route path="/staff" element={<PermissionRoute requires="module:staff"><Staff /></PermissionRoute>} />
                      <Route path="/workflows" element={<PermissionRoute requires="module:workflows"><Workflows /></PermissionRoute>} />
                      <Route path="/campaigns/:campaignId" element={<PermissionRoute requires="module:call-setup"><CampaignDetail /></PermissionRoute>} />
                      <Route path="/contacts/:contactId/call-history" element={<PermissionRoute requires="module:call-setup"><ContactCallHistory /></PermissionRoute>} />
                      <Route path="/marketplace" element={<PermissionRoute requires="module:marketplace"><Marketplace /></PermissionRoute>} />
                      <Route path="/marketplace/:appId" element={<PermissionRoute requires="module:marketplace"><AppDetail /></PermissionRoute>} />
                      {/* Website Builder now lives in its standalone workspace — redirect legacy route */}
                      <Route path="/websites" element={<Navigate to="/app/website-builder" replace />} />
                      <Route path="/analytics" element={<PermissionRoute requires="module:analytics"><Analytics /></PermissionRoute>} />
                      <Route path="/monitoring" element={<PermissionRoute requires="module:monitoring"><Monitoring /></PermissionRoute>} />
                      <Route path="/billing" element={<PermissionRoute requires="module:billing"><Billing /></PermissionRoute>} />
                      {/* Stripe returns here (success_url / cancel_url, see checkoutFlow.ts). */}
                      <Route path="/billing/success" element={<PermissionRoute requires="module:billing"><CheckoutSuccess /></PermissionRoute>} />
                      <Route path="/billing/failed" element={<PermissionRoute requires="module:billing"><CheckoutFailed /></PermissionRoute>} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/google-sheets" element={<GoogleSheetsManager />} />
                      <Route path="/google-sheets/:id/view" element={<GoogleSheetView />} />
                      <Route path="/zoho" element={<PermissionRoute requires="module:marketplace.page:zoho"><ZohoManager /></PermissionRoute>} />
                      <Route path="/google-calendar" element={<PermissionRoute requires="module:marketplace.page:google-calendar"><GoogleCalendarManager /></PermissionRoute>} />
                      <Route path="/sub-tenants" element={<PermissionRoute mainOnly><SubTenantsList /></PermissionRoute>} />
                      <Route path="/sub-tenants/:tenantId" element={<PermissionRoute mainOnly><SubTenantDetail /></PermissionRoute>} />
                      <Route path="/sub-tenants/:tenantId/agents/:id" element={<PermissionRoute mainOnly><SubTenantAgentViewPage /></PermissionRoute>} />
                      <Route path="/sub-tenants/:tenantId/agents/:id/edit" element={<PermissionRoute mainOnly><SubTenantEditAgentPage /></PermissionRoute>} />

                      {/* Default route for authenticated users */}
                      <Route path="/" element={<HomeRedirect />} />

                      {/* Redirect routes to home */}
                      <Route
                        path="/ai-employee"
                        element={<Navigate to="/dashboard" replace />}
                      />
                      <Route
                        path="/about"
                        element={<Navigate to="/dashboard" replace />}
                      />
                      <Route
                        path="/contact"
                        element={<Navigate to="/dashboard" replace />}
                      />
                      
                      {/* Catch all other routes and redirect to dashboard */}
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                    </DbcGate>
                  </main>
                </div>
              </div>
              {/* Mobile overlay */}
              {sidebarOpen && (
                <div className="flex">
                  <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                  />
                </div>
              )}
            </div>
          </Suspense>
        </ProtectedRoute>
      )}
    </div>
  );
}

// Checks /version.json only when the user returns to the tab after being away.
// Never interrupts an active session — no polling interval.
// Covers both "opened after a day" (long absence) and silent new deployments.
function useVersionCheck() {
  const initialBuildTime = useRef<number | null>(null);
  const lastActiveTime = useRef<number>(Date.now());

  useEffect(() => {
    // Fetch and compare version — reloads only if a new deploy is detected
    const checkVersion = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data: { buildTime: number } = await res.json();
        if (initialBuildTime.current === null) {
          // Store the build time seen on first load
          initialBuildTime.current = data.buildTime;
        } else if (data.buildTime !== initialBuildTime.current) {
          // New deployment detected — reload to get fresh chunks
          window.location.reload();
        }
      } catch {
        // Network offline — ignore silently
      }
    };

    // Record the build time on first load (no reload here)
    checkVersion();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const hiddenFor = Date.now() - lastActiveTime.current;
        // Only check if the user was away for at least 5 minutes
        if (hiddenFor > 5 * 60 * 1000) {
          checkVersion();
        }
      } else {
        // Tab going hidden — record time
        lastActiveTime.current = Date.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);
}

function App() {
  useVersionCheck();
  return (
    <HelmetProvider>
      <AuthProvider>
        {" "}
        {/* Wrap with AuthProvider */}
        <ThemeProvider>
          <Router>
            <TenantPermissionsProvider>
              <TenantViewProvider>
                <AgentProvider>
                  <ScrollToTop />
                  <AppContent />
                  {/* Cookie choice + consent-gated analytics (DPDP Act s.6). */}
                  <Suspense fallback={null}>
                    <CookieConsent />
                  </Suspense>
                  {/* Upgrade dialog for plan limits (cards, AI agents), opened from any screen. */}
                  <PlanLimitDialog />
                  <Toaster
                    position="top-right"
                    toastOptions={{ duration: 4000 }}
                    containerStyle={{ zIndex: 2147483646 }}
                    containerClassName="!z-[2147483646]"
                  />
                </AgentProvider>
              </TenantViewProvider>
            </TenantPermissionsProvider>
          </Router>
        </ThemeProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}

export default App;
