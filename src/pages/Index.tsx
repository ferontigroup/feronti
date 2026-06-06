import { Helmet } from 'react-helmet-async';
import Header from '@/components/landing/Header';
import HeroSection from '@/components/landing/HeroSection';
import WhatWeDoSection from '@/components/landing/WhatWeDoSection';
import HowWeHelpSection from '@/components/landing/HowWeHelpSection';
import OurWaySection from '@/components/landing/OurWaySection';
import ApproachSection from '@/components/landing/ApproachSection';
import ForWhoSection from '@/components/landing/ForWhoSection';
import PositionSection from '@/components/landing/PositionSection';
import ContactSection from '@/components/landing/ContactSection';
import Footer from '@/components/landing/Footer';

const TITLE = "Feronti — Tecnologia e Inteligência para Retail Media no Brasil";
const DESC  = "A Feronti desenvolve soluções de tecnologia para marcas e agências que anunciam em Mercado Livre, Meta, Google e Amazon. Conheça o Feronti Marketing Cloud.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Feronti",
  "url": "https://feronti.com.br",
  "logo": "https://feronti.com.br/logo.png",
  "description": "Tecnologia e inteligência para Retail Media no Brasil",
  "foundingDate": "2023",
  "address": { "@type": "PostalAddress", "addressCountry": "BR" },
  "sameAs": [
    "https://fmc.feronti.com.br",
    "https://marketingcloud.feronti.com.br"
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Produtos Feronti",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "SoftwareApplication",
          "name": "Feronti Marketing Cloud",
          "url": "https://fmc.feronti.com.br",
          "applicationCategory": "BusinessApplication",
          "description": "Plataforma unificada de retail media para Mercado Livre Ads, Meta Ads, Google Ads e Amazon Ads"
        }
      }
    ]
  }
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href="https://feronti.com.br" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content="https://feronti.com.br" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://feronti.com.br/og-image.jpg" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content="https://feronti.com.br/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <Header />
      <main>
        <HeroSection />
        <WhatWeDoSection />
        <HowWeHelpSection />
        <OurWaySection />
        <ApproachSection />
        <ForWhoSection />
        <PositionSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
