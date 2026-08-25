# Jurisdiction package review

Review the complete TypeScript package before reviewing or applying SQL. The package must stand on its own as a faithful inventory of the proposed jurisdiction data.

## Review sequence

1. Confirm the jurisdiction slug, parent, level, code, name, coverage status, demo flag, and active flag.
2. Compare every agency, document, source, rule, relationship, group, requirement, and fee with the associated verification record.
3. Confirm all referenced slugs exist either in the package or in the declared national reference-data context.
4. Confirm state-specific identity documents belong to this state. A national identity document may be referenced only through its ancestor jurisdiction record.
5. Confirm every production rule uses a non-demo official source and has its own preparation/review metadata.
6. Confirm every group has requirements, a valid operator/minimum, and deterministic `sortOrder` values.
7. Confirm every accepted-document relationship points to the intended rule and an in-scope identity document.
8. Confirm every scenario has a documented expected outcome. An unimplemented jurisdiction uses `unsupported`; it does not invent a result.
9. Run `npm run validate:data` and review all changes to the package and verification record in the same pull request.

## Migration comparison

After package approval, compare the migration row-for-row with the package. Insert in dependency order and resolve IDs by stable slugs; never hardcode generated database IDs. The migration must not contain a record absent from the approved package.

Texas currently passes this review only as a research scaffold: its rule-bearing arrays are empty and its sole scenario expects `unsupported`.

Indiana currently passes as published coverage for the encoded SOS subset: official sources are verified through 2026-11-02, the public scenarios expect results, and BMV application lists, exemptions, and provisional-ballot follow-up remain unencoded.
