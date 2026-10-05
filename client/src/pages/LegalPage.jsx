import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, FileText, ChevronRight } from 'lucide-react';

export default function LegalPage() {
  const { currentRoute, navigate } = useStore();
  const pageType = currentRoute.page || 'terms';

  const contentMap = {
    terms: {
      title: 'Terms & Conditions',
      lastUpdated: 'January 15, 2026',
      sections: [
        {
          heading: '1. Introduction & Operating Scope',
          body: 'ValorVault operates as an independent peer verification marketplace and escrow intermediary for digital gaming assets and creator accounts. By placing an order, submitting payment details, or listing inventory on ValorVault, you expressly agree to be bound by these Terms & Conditions.'
        },
        {
          heading: '2. Manual Escrow & Payment Verification',
          body: 'All customer payments processed via UPI or Direct Bank Transfer are manually verified against banking records by our operations team before digital inventory is released. Submission of fraudulent or recycled UTR numbers will result in immediate permanent account suspension and blacklisting across gaming federations.'
        },
        {
          heading: '3. Digital Product Custody & Inspection',
          body: 'Upon payment confirmation, digital assets are deposited directly into your authenticated Digital Vault. Buyers are granted an inspection window to verify login credentials, region, rank, and inventory. Any discrepancies must be reported to our support desk immediately prior to confirming full access.'
        },
        {
          heading: '4. Limitation of Liability',
          body: 'ValorVault is not affiliated with, endorsed by, or sponsored by Riot Games, Krafton, Tencent, Garena, or Google LLC. Game titles, trademarks, and associated logos belong to their respective copyright holders.'
        }
      ]
    },
    privacy: {
      title: 'Privacy Policy',
      lastUpdated: 'January 15, 2026',
      sections: [
        {
          heading: '1. Information We Collect',
          body: 'We collect minimal customer information necessary to authenticate purchases and deliver digital goods: account name, email address, phone number (used for order and delivery notifications), and transaction references (UTR number and payment screenshots).'
        },
        {
          heading: '2. Storage & Vault Encryption',
          body: 'Digital credentials, passwords, and voucher codes are stored using encrypted fields accessible exclusively by authenticated buyers through their private Digital Vault. We never sell, rent, or trade your personal or gaming data to third-party advertisers.'
        },
        {
          heading: '3. Data Retention & Deletion',
          body: 'Transactional audit records are retained for compliance with financial accounting standards. Users may request account deletion and removal of auxiliary telemetry by contacting iushyt12@gmail.com.'
        }
      ]
    },
    'refund-policy': {
      title: 'Refund & Inspection Policy',
      lastUpdated: 'January 15, 2026',
      sections: [
        {
          heading: '1. 100% First-Login Inspection Guarantee',
          body: 'If credentials delivered to your Digital Vault fail initial authentication, or if account specifications (rank, skins, region) differ materially from the catalog listing, a full 100% refund or replacement will be provided immediately upon verification by our support desk.'
        },
        {
          heading: '2. Warranty Period & Conditions',
          body: 'Accounts carry a 30-day anti-recall warranty. To qualify for warranty protection, the buyer must not use third-party cheat software, unauthorized injectors, or share credentials with unauthorized external parties.'
        },
        {
          heading: '3. Refund Disbursement',
          body: 'Approved refunds are credited directly back to the original remitting UPI ID or bank account within 24–48 hours after arbitration is concluded.'
        }
      ]
    },
    'acceptable-use': {
      title: 'Acceptable Use Policy',
      lastUpdated: 'January 15, 2026',
      sections: [
        {
          heading: '1. Prohibited Activities',
          body: 'Users are strictly prohibited from submitting forged payment screenshots, sharing bot accounts, using automated scraping tools against our product catalog, or engaging in hostile dispute extortion.'
        },
        {
          heading: '2. Account Security Compliance',
          body: 'Buyers must change passwords and link verified recovery channels immediately upon receiving credentials from the Digital Vault. Sharing account access with third parties voids platform warranty.'
        },
        {
          heading: '3. Sanctions & Legal Enforcement',
          body: 'Violations of this policy will result in account termination, forfeiture of escrow balance, and reporting to relevant anti-fraud enforcement authorities.'
        }
      ]
    }
  };

  const currentContent = contentMap[pageType] || contentMap.terms;

  return (
    <div className="bg-[#0B0E14] min-h-screen py-10 lg:py-16 text-slate-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <span onClick={() => navigate('home')} className="hover:text-white cursor-pointer transition">
            Home
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white font-bold">{currentContent.title}</span>
        </div>

        {/* Header */}
        <div className="border-b border-[#1E2536] pb-6 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-wider text-[#A78BFA] bg-[#7C4DFF]/15 px-2.5 py-1 rounded-md border border-[#7C4DFF]/30">
            <ShieldCheck className="w-4 h-4" />
            <span>Platform Governance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-heading font-black text-white tracking-tight">
            {currentContent.title}
          </h1>
          <p className="text-xs text-slate-400">
            Last Updated: {currentContent.lastUpdated} • Escrow Protocol v2.4
          </p>
        </div>

        {/* Policy Sections */}
        <div className="space-y-6">
          {currentContent.sections.map((sec, idx) => (
            <div key={idx} className="p-6 sm:p-8 rounded-2xl bg-[#121620] border border-[#1E2536] space-y-3">
              <h2 className="text-base sm:text-lg font-heading font-black text-white">
                {sec.heading}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
