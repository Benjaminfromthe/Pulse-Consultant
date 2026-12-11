const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'https://pulseconsultant.com'

export default function OrganizationJsonLd() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Pulse Consultant',
    alternateName: 'Independent Banking & Corporate Finance Strategy Advisor',
    url: baseUrl,
    logo: `${baseUrl}/opengraph-image`,
    description: 'Independent Banking & Corporate Finance Strategy Advisor. Strategy. Capital. Growth. Connecting Strategy, Capital and Growth.',
    slogan: 'Strategy. Capital. Growth.',
    serviceType: ['Banking Strategy & Transformation','Corporate Finance & Transaction Advisory','Capital Mobilization & Investment Advisory','Business Development & Strategic Partnerships'],
    contactPoint: { '@type': 'ContactPoint', contactType: 'Confidential mandate inquiry', url: `${baseUrl}/contact`, availableLanguage: ['English','French'] },
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
}
