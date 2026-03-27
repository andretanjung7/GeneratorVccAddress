import { faker, fakerEN_US, fakerKO, fakerEN_GB, fakerEN_CA, fakerEN_AU } from '@faker-js/faker';

const fakers = {
    'US': fakerEN_US,
    'KR': fakerKO,
    'UK': fakerEN_GB,
    'GB': fakerEN_GB,
    'CA': fakerEN_CA,
    'AU': fakerEN_AU
};

// Default mapping for country names
const countryNames = {
    'US': 'United States',
    'KR': 'South Korea',
    'UK': 'United Kingdom',
    'GB': 'United Kingdom',
    'CA': 'Canada',
    'AU': 'Australia'
};

export function generateIdentity(countryCode = 'US', stateName = '') {
    const code = countryCode.toUpperCase();
    
    // Fallback to US faker if country not explicitly supported by a specific locale, 
    // but try to generate generic address
    const f = fakers[code] || fakerEN_US;
    
    // Always generate Latin names for readability
    const nameFaker = (code === 'KR') ? fakerEN_US : f; 
    
    const country = countryNames[code] || code;
    const state = stateName || f.location.state();

    return {
        name: nameFaker.person.fullName(),
        address: f.location.streetAddress(),
        city: f.location.city(),
        state: state,
        zip: f.location.zipCode(),
        country: country
    };
}
