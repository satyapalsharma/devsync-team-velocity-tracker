# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | :white_check_mark: |
| 0.x     | :x:                |

We release patches for the latest minor version of the current major release.

---

## Reporting a Vulnerability

We take the security of this project seriously. If you discover a security vulnerability, please follow these steps:

1. **Do NOT open a public GitHub issue** for the vulnerability.
2. **Email us directly** at [security@your-org.com](mailto:security@your-org.com) with:
   - A description of the vulnerability and its potential impact.
   - Steps to reproduce the issue (proof-of-concept, screenshots, or curl commands).
   - The affected version(s) of the software.
   - Any suggested fixes or mitigations you are aware of.
3. **Encrypt sensitive reports** using our [PGP public key](https://your-org.com/pgp-key.asc) if the disclosure includes sensitive data.

You should receive an acknowledgement within **48 hours** and a more detailed response within **7 business days** outlining the steps we will take to address the issue.

---

## Security Best Practices for Contributors

- Never commit secrets, API keys, or credentials to version control.
- Use `bcrypt` (or a comparable slow hash function) for all password storage — never store plain-text passwords.
- Validate and sanitise all user-supplied input using the `zod` schemas in `src/lib/validation.ts`.
- Use parameterised queries (Prisma handles this automatically) to prevent SQL injection.
- Keep dependencies up to date; run `npm audit` regularly and address high/critical findings promptly.
- Follow the principle of least privilege when assigning roles via the RBAC system.
- Ensure all cookies use `Secure`, `HttpOnly`, and `SameSite` attributes (NextAuth.js defaults).

---

## Disclosure Policy

- We follow **coordinated disclosure**. Please give us a reasonable amount of time to fix the issue before publishing any details.
- Once a fix is released we will credit you (unless you prefer to remain anonymous) in the security advisory.
