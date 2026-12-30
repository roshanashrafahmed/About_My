import { useState } from 'react';
import { useLanguage } from '../LanguageContext.jsx';
import ImageLightbox from './ImageLightbox.jsx';

// Links per project index; without a `label` the translated link text is used.
// `linkKey` is the admin switch that shows or hides the link (see projectSwitches.js).
const PROJECT_LINKS = [
  [{ linkKey: 'airlineLink', href: 'https://github.com/roshanashrafahmed/airline-ticket-booking-using-python/blob/main/roshan1.py' }],
  [{ linkKey: 'ainextLink', href: 'https://roshanashrafahmed.github.io/Ainext/index.html' }],
  [{ linkKey: 'chatbotLink', href: 'https://roshanashrafahmed.github.io/chatbot/' }],
  [{ linkKey: 'iwmsLink', href: 'http://115.245.93.26:4126/' }],
  [
    { linkKey: 'ascentLink', label: 'Ascent', href: 'https://ascent.hrms.azcentrix.com/Auth/Login' },
    { linkKey: 'stylcoveLink', label: 'Stylcove', href: 'https://homworks.azcentrix.com/Auth/Login' },
  ],
];

const IWMS_IMG = `${import.meta.env.BASE_URL}assets/projects/iwms/`;
const ASCENT_IMG = `${import.meta.env.BASE_URL}assets/projects/hrms/`;
const STYLCOVE_IMG = `${import.meta.env.BASE_URL}assets/projects/stylcove/`;

// Screenshot galleries per project index. Names, IDs, contacts and amounts in them are sample data,
// except galleries marked `sampleData: false`, which are shown without the "sample data" note.
// `imageKey` is the admin switch that shows or hides the gallery (see projectSwitches.js).
const PROJECT_GALLERIES = {
  3: [
    {
      label: 'Web App',
      imageKey: 'iwmsImages',
      sampleData: false,
      images: [
        { src: `${IWMS_IMG}01-login.webp`, caption: 'Login — secure sign-in to the waste management workspace' },
        { src: `${IWMS_IMG}02-superadmin-dashboard.webp`, caption: 'Superadmin dashboard — companies, projects, staff, collection trend and sign-in activity' },
        { src: `${IWMS_IMG}03-operations-dashboard.webp`, caption: 'Operations dashboard — ward collection ticker, vehicle status, live map and grievances' },
        { src: `${IWMS_IMG}04-admin-dashboard.webp`, caption: "Admin dashboard — today's vehicles, trips, collections and complaints" },
        { src: `${IWMS_IMG}05-vehicle-status.webp`, caption: 'Vehicle status — live map with trip progress and collected weight per vehicle' },
        { src: `${IWMS_IMG}06-vehicle-tracking.webp`, caption: 'Vehicle tracking — running, idle and parked vehicles on the map' },
        { src: `${IWMS_IMG}07-vehicle-history.webp`, caption: 'Vehicle history — route playback for a selected vehicle and time range' },
        { src: `${IWMS_IMG}08-company-master.webp`, caption: 'Company master — searchable records with status, filters and export' },
      ],
    },
  ],
  4: [
    {
      label: 'Ascent',
      imageKey: 'ascentImages',
      images: [
        { src: `${ASCENT_IMG}1-dashboard.webp`, caption: 'Employee dashboard — attendance punch, calendar, leave summary & quick actions' },
        { src: `${ASCENT_IMG}6-approvals.webp`, caption: 'Approvals — pending leave requests by type with bulk approve, filters and export' },
        { src: `${ASCENT_IMG}7-employee-profile.webp`, caption: 'Employee profile — personal, contact, employment and organization details' },
        { src: `${ASCENT_IMG}2-system-admin.webp`, caption: 'System administration — access, organization, employee & location masters' },
        { src: `${ASCENT_IMG}3-interns.webp`, caption: 'Interns module with the expanded navigation sidebar' },
        { src: `${ASCENT_IMG}4-notifications.webp`, caption: 'Notifications — approve or reject travel, expense and leave requests inline' },
        { src: `${ASCENT_IMG}5-reports.webp`, caption: 'Reports — attendance, leave and TADA expense statements' },
      ],
    },
    {
      label: 'Stylcove',
      imageKey: 'stylcoveImages',
      images: [
        { src: `${STYLCOVE_IMG}01-dashboard.webp`, caption: 'Dashboard — attendance punch, calendar, leave balance, holidays and birthdays' },
        { src: `${STYLCOVE_IMG}02-profile.webp`, caption: 'Profile — work profile, placement and personal & contact details' },
        { src: `${STYLCOVE_IMG}03-edit-profile.webp`, caption: 'Edit profile — identity, employment and contact fields' },
        { src: `${STYLCOVE_IMG}04-shift-scheduling.webp`, caption: 'Shift scheduling — monthly roster per employee with bulk assign' },
        { src: `${STYLCOVE_IMG}05-attendance-muster.webp`, caption: 'Attendance muster — month grid grouped by region with P / A / L / WO totals' },
        { src: `${STYLCOVE_IMG}06-salary-generation.webp`, caption: 'Salary generation — gross, LOP, payable days and pay components' },
        { src: `${STYLCOVE_IMG}07-payroll-management.webp`, caption: 'Payroll management — setup, processing, payslips and approvals' },
        { src: `${STYLCOVE_IMG}08-manager-self-service.webp`, caption: 'Manager self service — travel, attendance, claims, leave and expense approvals' },
        { src: `${STYLCOVE_IMG}09-letter-management.webp`, caption: 'Letter management — offer, confirmation, promotion and exit letters' },
        { src: `${STYLCOVE_IMG}10-confirmation-letter.webp`, caption: 'Confirmation letter — company, employee and confirmation details' },
      ],
    },
  ],
};

export default function Projects({ projectSettings }) {
  const { t } = useLanguage();
  const [gallery, setGallery] = useState(null);
  const visibleLinks = (i) => (PROJECT_LINKS[i] || []).filter((l) => projectSettings[l.linkKey]);
  const visibleGalleries = (i) => (PROJECT_GALLERIES[i] || []).filter((g) => projectSettings[g.imageKey]);

  return (
    <section className="section projects-section relative overflow-hidden py-[50px]" id="projects">
      <div className="rain-lines absolute inset-0 flex justify-evenly z-[1] pointer-events-none" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div className="container relative z-[2] w-full max-w-[1180px] mx-auto px-6">
        <h2 className="section-title projects-title relative flex w-fit items-center gap-3.5 text-[clamp(1.7rem,3vw,2.3rem)] font-bold tracking-[-0.02em] mb-11 pb-2.5" data-animate><span className="tag text-[0.8rem] font-bold rounded-lg px-3 py-1.5">{t.projects.tag}</span>{t.projects.title}</h2>

        <div className="projects-grid grid gap-[26px] grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
          {t.projects.items.map((p, i) => (
            <article className="project-card relative rounded-[var(--radius)] p-[30px] overflow-hidden" data-animate key={p.title}>
              <div className="project-glow"></div>
              <h3 className="relative text-[1.12rem] font-bold mb-1.5">{p.title}</h3>
              <span className="project-date relative block text-[0.78rem] mb-3.5">{p.date}</span>
              <p className="relative mb-[18px] text-[0.92rem]">{p.desc}</p>
              <div className="project-tags relative flex flex-wrap gap-2 mb-[18px]">
                {p.tags.map((tag) => <span className="text-[0.75rem] font-semibold px-2.5 py-1 rounded-full" key={tag}>{tag}</span>)}
              </div>
              {!PROJECT_LINKS[i] && (
                <span className="project-link muted relative font-semibold text-[0.9rem]">{t.projects.internalProject}</span>
              )}
              {visibleLinks(i).length > 0 && (
                <div className="relative flex flex-wrap gap-x-5 gap-y-1.5">
                  {visibleLinks(i).map((l) => (
                    <a href={l.href} target="_blank" rel="noopener" className="project-link font-semibold text-[0.9rem]" key={l.href}>{l.label ? `${l.label} →` : p.linkLabel}</a>
                  ))}
                </div>
              )}
              {visibleGalleries(i).length > 0 && (
                <div className="project-gallery relative">
                  <span className="project-gallery-label">{t.projects.viewImages}</span>
                  <div className="flex flex-wrap gap-2">
                    {visibleGalleries(i).map((g) => (
                      <button type="button" key={g.label} className="project-gallery-btn" onClick={() => setGallery({ images: g.images, title: `${p.title} · ${g.label}`, note: g.sampleData === false ? null : t.projects.sampleData })}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>
                        {g.label}
                        <span className="project-gallery-count">{g.images.length}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
      {gallery && (
        <ImageLightbox images={gallery.images} title={gallery.title} note={gallery.note} onClose={() => setGallery(null)} />
      )}
    </section>
  );
}
