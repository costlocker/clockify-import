import type { GraphQLPerson } from '../types/graphql.js';
import { MissingPeopleError } from '../utils/errors.js';
import { normalizeEmail } from '../utils/string-utils.js';
import { findMissingItems } from './base-validator.js';
import { createMapByKey } from './map-utils.js';

/**
 * Validates that all people (emails) from Excel exist in Costlocker
 */
export class PeopleValidator {
  /**
   * Validate people by email
   * @param excelEmails Set of email addresses from Excel
   * @param costlockerPeople Array of people from Costlocker
   * @throws MissingPeopleError if any people are missing
   */
  static validate(
    excelEmails: Set<string>,
    costlockerPeople: GraphQLPerson[]
  ): void {
    const costlockerEmails = new Set(
      costlockerPeople.map((p) => normalizeEmail(p.email))
    );

    const missingEmails = findMissingItems(
      excelEmails,
      costlockerEmails,
      normalizeEmail
    );

    if (missingEmails.length > 0) {
      throw new MissingPeopleError(missingEmails);
    }
  }

  /**
   * Create a map of email to person object for quick lookup
   */
  static createPeopleMap(people: GraphQLPerson[]): Map<string, GraphQLPerson> {
    return createMapByKey(people, (person) => normalizeEmail(person.email));
  }
}


