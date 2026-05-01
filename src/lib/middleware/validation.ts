/**
 * Middleware/Chain of Responsibility Pattern — Request validation pipeline
 * 
 * Validators are chained together. Each validator checks one aspect
 * of the request. If any validator fails, the chain stops.
 */

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface IValidator {
  validate(data: Record<string, unknown>): ValidationResult;
  setNext(validator: IValidator): IValidator;
}

export abstract class BaseValidator implements IValidator {
  private nextValidator: IValidator | null = null;

  abstract validate(data: Record<string, unknown>): ValidationResult;

  setNext(validator: IValidator): IValidator {
    this.nextValidator = validator;
    return validator;
  }

  protected validateNext(data: Record<string, unknown>): ValidationResult {
    if (!this.nextValidator) return { valid: true, errors: [] };
    return this.nextValidator.validate(data);
  }
}

// --- Concrete Validators ---

export class RequiredFieldsValidator extends BaseValidator {
  constructor(private fields: string[]) { super(); }

  validate(data: Record<string, unknown>): ValidationResult {
    const errors: string[] = [];
    for (const field of this.fields) {
      if (!data[field] || (typeof data[field] === 'string' && !(data[field] as string).trim())) {
        errors.push(`${field} is required`);
      }
    }
    if (errors.length > 0) return { valid: false, errors };
    return this.validateNext(data);
  }
}

export class RoomIdValidator extends BaseValidator {
  validate(data: Record<string, unknown>): ValidationResult {
    const roomId = data.roomId as string;
    if (roomId && !/^[A-Za-z]-\d{1,3}|Lab-[A-Za-z]+-\d{2}$/.test(roomId)) {
      return { valid: false, errors: ['Room ID must follow format: Building-RoomNumber (e.g., A-101, Lab-Chem-01)'] };
    }
    return this.validateNext(data);
  }
}

export class DescriptionLengthValidator extends BaseValidator {
  constructor(private minLen = 10, private maxLen = 2000) { super(); }

  validate(data: Record<string, unknown>): ValidationResult {
    const desc = data.description as string;
    if (desc && desc.length < this.minLen) {
      return { valid: false, errors: [`Description must be at least ${this.minLen} characters`] };
    }
    if (desc && desc.length > this.maxLen) {
      return { valid: false, errors: [`Description must be under ${this.maxLen} characters`] };
    }
    return this.validateNext(data);
  }
}

export class PriorityValidator extends BaseValidator {
  validate(data: Record<string, unknown>): ValidationResult {
    const priority = data.priority as number;
    if (priority !== undefined && ![1, 2, 3].includes(priority)) {
      return { valid: false, errors: ['Priority must be 1, 2, or 3'] };
    }
    return this.validateNext(data);
  }
}

export class StatusValidator extends BaseValidator {
  private validStatuses = ['open', 'assigned', 'in_progress', 'resolved', 'escalated'];

  validate(data: Record<string, unknown>): ValidationResult {
    const status = data.status as string;
    if (status && !this.validStatuses.includes(status)) {
      return { valid: false, errors: [`Status must be one of: ${this.validStatuses.join(', ')}`] };
    }
    return this.validateNext(data);
  }
}

// --- Builder for creating validation chains ---
export class ValidationChainBuilder {
  private firstValidator: IValidator | null = null;
  private lastValidator: IValidator | null = null;

  add(validator: IValidator): ValidationChainBuilder {
    if (!this.firstValidator) {
      this.firstValidator = validator;
      this.lastValidator = validator;
    } else {
      this.lastValidator!.setNext(validator);
      this.lastValidator = validator;
    }
    return this;
  }

  build(): IValidator {
    return this.firstValidator!;
  }

  validate(data: Record<string, unknown>): ValidationResult {
    if (!this.firstValidator) return { valid: true, errors: [] };
    return this.firstValidator.validate(data);
  }
}

// Pre-built validation chains
export function createTicketValidationChain(): IValidator {
  return new ValidationChainBuilder()
    .add(new RequiredFieldsValidator(['roomId', 'description']))
    .add(new RoomIdValidator())
    .add(new DescriptionLengthValidator())
    .build();
}

export function updateTicketValidationChain(): IValidator {
  return new ValidationChainBuilder()
    .add(new StatusValidator())
    .add(new PriorityValidator())
    .build();
}
