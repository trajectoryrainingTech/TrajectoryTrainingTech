import { Navigate, Route, Routes } from 'react-router-dom';
import { JsonLd } from '@/components/site/json-ld';
import { SiteLayout } from '@/components/site/site-layout';
import { ToastProvider } from '@/components/ui/toast';
import { organizationJsonLd, serviceJsonLd } from '@/lib/seo';
import { HomePage } from '@/pages/home';
import { AboutPage } from '@/pages/about';
import { CommunityPage } from '@/pages/community';
import { ContactPage } from '@/pages/contact';
import { InsightsPage } from '@/pages/insights';
import { WorkPage } from '@/pages/work';
import { SchoolsConsultancyPage } from '@/pages/schools-consultancy';
import { ProgramsPage } from '@/pages/programs';
import { ProgramDetailPage } from '@/pages/program-detail';
import { NotFoundPage } from '@/pages/not-found';
import { AdminSessionLayout } from '@/pages/admin/admin-session-layout';
import { AdminShellLayout } from '@/pages/admin/admin-shell-layout';
import { AdminLoginPage } from '@/pages/admin/login';
import { AdminDashboardPage } from '@/pages/admin/dashboard';
import { AdminPagesPage } from '@/pages/admin/pages';
import { AdminPageBuilderPage } from '@/pages/admin/page-builder';
import { AdminSeoPage } from '@/pages/admin/seo';
import { AdminSocialPage } from '@/pages/admin/social';
import { AdminOffPagePage } from '@/pages/admin/off-page';

/**
 * Route table for the site. The public storefront lives under the SiteLayout shell
 * (header + footer); the admin CMS is a separate tree under the session shell.
 */
export function App() {
  return (
    <>
      <JsonLd data={organizationJsonLd('Organization')} />
      <JsonLd
        data={serviceJsonLd({
          name: 'STEM lab setup and teacher training consultancy',
          description:
            'Trajectory Training and Consultancy sets up robotics, AI and IoT labs and trains teachers in Karachi, Sindh and across Pakistan.',
          path: '/schools-consultancy',
          serviceType: 'STEM education and training consultancy',
        })}
      />
      <a
        href="#main"
        className="sr-only-focusable absolute left-4 top-4 z-[70] rounded-sm bg-navy px-4 py-2 text-sm text-white"
      >
        Skip to content
      </a>
      <ToastProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomePage />} />
            {/* Legacy/redirect alias — the standalone site has no separate lander, so
                anything arriving here is sent to the home page instead of 404ing. */}
            <Route path="/lander" element={<Navigate to="/" replace />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/schools-consultancy" element={<SchoolsConsultancyPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/programs/:slug" element={<ProgramDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin" element={<AdminSessionLayout />}>
            <Route path="login" element={<AdminLoginPage />} />
            <Route element={<AdminShellLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="pages" element={<AdminPagesPage />} />
              <Route path="pages/:slug" element={<AdminPageBuilderPage />} />
              <Route path="seo" element={<AdminSeoPage />} />
              <Route path="social" element={<AdminSocialPage />} />
              <Route path="off-page" element={<AdminOffPagePage />} />
            </Route>
          </Route>
        </Routes>
      </ToastProvider>
    </>
  );
}
