import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const sections = [
  ['Information you provide', 'When you submit a meeting request, the website stores your name, phone number, preferred meeting date and time, meeting type and any notes so the studio can review and manage your request. A tracking code is generated so you can check the request status without creating an account. This website does not create customer accounts or take online payments.'],
  ['How information is used', 'Information submitted through the meeting scheduler is used to review your request, contact you about availability, arrange a studio visit and update the meeting status shown when you use your tracking code.'],
  ['Website data and preferences', 'Your favourites list is stored in your browser using local storage. The admin dashboard uses session storage for its sign-in token. The website API stores meeting requests, catalogue information and website settings in local project files in this starter version.'],
  ['Third-party services', 'Instagram, Google Fonts and any configured hosting provider are third-party services. Their own privacy policies and terms apply when you use those services. Do not include sensitive personal information in meeting notes or public enquiries.'],
  ['Data retention and security', 'Meeting requests remain in the website server data until the site owner removes them. Before a public launch, the site owner must configure secure hosting, HTTPS, backups, appropriate access controls and a documented retention process.'],
  ['Your choices', 'You can clear saved favourites by clearing this website’s local storage in your browser. For a question about information you have sent to the studio, contact the business using the contact details published on the website.'],
  ['Policy changes', 'This policy may be updated when the website adds services or changes how information is handled. The latest version will be published on this page.']
];

export default function PrivacyPolicyPage() {
  return (
    <div className="page-shell legal-shell">
      <section className="page-intro container-wide legal-intro-top">
        <p className="section-kicker">The details</p>
        <h1 className="page-title">Privacy <em>policy</em></h1>
        <p>
          Your privacy matters. This page explains what information this storefront collects, how it is used, and what happens when you contact the studio.
        </p>
        <span className="legal-updated">Last updated · 4 December 2026</span>
      </section>
      <div className="legal-content container-wide">
        <div className="legal-copy">
          {sections.map(([title, body]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
        <div className="legal-footnote">
          <span>Starter policy template</span>
          <p>
            The business owner should review and adapt it to actual data practices and applicable local privacy laws before publishing the site.
          </p>
        </div>
        <Link className="text-link legal-return" to="/">
          Back to the storefront <ArrowUpRight size={15} strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  );
}
