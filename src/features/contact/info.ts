// Store contact details shown on the Contact page and in the footer.
// Online-only store: no physical address.
export const CONTACT = {
  phone: '123-456-7868',
  email: 'info@example.com',
  hours: 'Monday to Friday',
  hoursTime: '10am - 6pm (New York time)',
};

export const phoneHref = `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`;
export const emailHref = `mailto:${CONTACT.email}`;
