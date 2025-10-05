
// Interface for Google OAuth profile data
export interface GoogleProfile {
  id: string;
  emails: Array<{ value: string; verified?: boolean }>;
  name: {
    givenName: string;
    familyName: string;
  };
  photos?: Array<{ value: string }>;
}

// Personal email domains that should create personal organizations
const personalDomains = new Set([
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'aol.com',
    'icloud.com',
    'protonmail.com',
    'mail.com',
    'yandex.com',
    'zoho.com',
]);

export const getVerifiedEmail = (profile: GoogleProfile): string | null => {
    // Prefer verified emails, fallback to first email
    const verifiedEmail = profile.emails.find(email => email.verified);
    if (verifiedEmail) {
        return verifiedEmail.value;
    }

    return profile.emails[0]?.value || null;
}

export const extractDomain = (email: string): string => {
    return email.split('@')[1]?.toLowerCase() || '';
}

export const isBusinessDomain = (domain: string): boolean => {
    return !personalDomains.has(domain);
} 

export const generateCompanyName = (domain: string): string => {
    const companyName = domain.split('.')[0] || '';
    return companyName
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
}

export const sanitizeSlug = (input: string): string => {
    return input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
