# Clean Architecture Rules & Best Practices

## Core Principles

### 1. Dependency Rule (The Golden Rule)

**Source code dependencies must point only inward, toward higher-level policies.**

```
┌─────────────────────────────────────┐
│   Interface Layer (UI/Tests)        │ ← Depends on Application
├─────────────────────────────────────┤
│   Application Layer (Use Cases)     │ ← Depends on Domain
├─────────────────────────────────────┤
│   Domain Layer (Entities/Business)  │ ← Depends on Nothing
├─────────────────────────────────────┤
│   Infrastructure (DB/External)      │ ← Depends on Domain (interfaces)
└─────────────────────────────────────┘
```

**Rules:**
- ✅ Inner layers NEVER depend on outer layers
- ✅ Outer layers depend on inner layer abstractions (interfaces)
- ✅ Domain layer has ZERO external dependencies
- ❌ Never import infrastructure code into domain layer
- ❌ Never import UI/framework code into use cases

### 2. Screaming Architecture

**Your architecture should scream what the application does, not what framework it uses.**

**Good Structure (Screams "OTP System"):**
```
src/
├── domain/
│   ├── entities/
│   │   └── OTP.ts              ← Business entity
│   └── repositories/
│       └── OTPRepository.ts     ← Business contract
├── application/
│   └── use-cases/
│       └── GenerateOTP.ts       ← Business use case
└── infrastructure/
    └── repositories/
        └── InMemoryOTPRepository.ts
```

**Bad Structure (Screams "Node.js/Express"):**
```
src/
├── controllers/
├── models/
├── routes/
└── middleware/
```

**Rules:**
- ✅ Folders named after business concepts (OTP, Order, Delivery)
- ✅ File names describe business intent (GenerateOTP, ValidateOTP)
- ✅ Architecture visible at first glance
- ❌ Avoid framework-centric names (controllers, models, services)
- ❌ Don't organize by technical patterns

## Layer-Specific Rules

### Domain Layer Rules

**Location:** `src/domain/`

**What Goes Here:**
- Business entities (OTP, Order, User)
- Value objects (Email, PhoneNumber, OTPCode)
- Domain interfaces (repositories, services)
- Business rules and validations
- Domain events

**Rules:**
1. ✅ **Zero External Dependencies** - No imports from npm packages except TypeScript types
2. ✅ **Pure Business Logic** - Only domain concepts, no technical details
3. ✅ **Framework Agnostic** - Should work in browser, Node.js, or Deno
4. ✅ **Immutable Entities** - Use `readonly` properties when possible
5. ✅ **Rich Domain Models** - Entities contain behavior, not just data
6. ❌ **No Infrastructure** - No database code, no HTTP, no file I/O
7. ❌ **No Use Case Logic** - Orchestration belongs in application layer

**Example (Good):**
```typescript
export class OTP {
  public readonly orderId: string;
  public readonly code: string;
  public readonly expiresAt: Date;

  constructor(orderId: string, code: string, expiresAt: Date) {
    if (code.length < 4 || code.length > 6) {
      throw new Error('OTP must be 4-6 digits');
    }
    this.orderId = orderId;
    this.code = code;
    this.expiresAt = expiresAt;
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isValid(codeToValidate: string): boolean {
    return this.code === codeToValidate && !this.isExpired();
  }
}
```

### Application Layer Rules

**Location:** `src/application/use-cases/`

**What Goes Here:**
- Use cases (business workflows)
- Application services
- DTOs (Data Transfer Objects)
- Command/Query handlers
- Application-level validation

**Rules:**
1. ✅ **One Use Case per File** - Single Responsibility Principle
2. ✅ **Depend on Domain Interfaces** - Never concrete implementations
3. ✅ **Orchestrate Domain Objects** - Coordinate entities and repositories
4. ✅ **Framework Agnostic** - No HTTP, no Express, no Fastify
5. ✅ **Testable Without Infrastructure** - Use mocks/stubs for dependencies
6. ✅ **Clear Input/Output** - Explicit parameters and return types
7. ❌ **No Business Rules** - Delegate to domain entities
8. ❌ **No Infrastructure Details** - No SQL, no file paths, no URLs

**Example (Good):**
```typescript
export class GenerateOTP {
  constructor(private readonly otpRepository: IOTPRepository) {}

  execute(orderId: string, validityMinutes: number = 15): string {
    // Orchestration logic
    const code = this.generateRandomCode();
    const expiresAt = this.calculateExpiration(validityMinutes);

    // Use domain entity
    const otp = new OTP(orderId, code, expiresAt);

    // Use repository interface
    this.otpRepository.save(otp);

    return code;
  }

  private generateRandomCode(): string {
    // Code generation logic
  }

  private calculateExpiration(minutes: number): Date {
    // Expiration calculation
  }
}
```

### Infrastructure Layer Rules

**Location:** `src/infrastructure/`

**What Goes Here:**
- Repository implementations
- Database adapters
- External API clients
- File system access
- Framework-specific code

**Rules:**
1. ✅ **Implement Domain Interfaces** - Follow interface contracts exactly
2. ✅ **All External Dependencies** - Database, HTTP, filesystem, etc.
3. ✅ **Dependency Injection** - Provide implementations at runtime
4. ✅ **Adapter Pattern** - Adapt external libraries to domain interfaces
5. ✅ **Error Handling** - Convert infrastructure errors to domain errors
6. ❌ **No Business Logic** - Pure technical implementation
7. ❌ **No Domain Knowledge** - Just save/retrieve, no validation

**Example (Good):**
```typescript
export class InMemoryOTPRepository implements IOTPRepository {
  private otps: Map<string, OTP>;

  constructor() {
    this.otps = new Map();
  }

  save(otp: OTP): void {
    this.otps.set(otp.orderId, otp);
  }

  findByOrderId(orderId: string): OTP | null {
    return this.otps.get(orderId) || null;
  }

  delete(orderId: string): void {
    this.otps.delete(orderId);
  }
}
```

### Interface/Presentation Layer Rules

**Location:** `tests/`, `src/api/controllers/`, `src/cli/`

**What Goes Here:**
- HTTP controllers/routes
- CLI commands
- GraphQL resolvers
- Test files
- View models/presenters

**Rules:**
1. ✅ **Thin Layer** - Minimal logic, mostly delegation
2. ✅ **Framework Specific** - Only place where framework code appears
3. ✅ **Dependency Injection** - Wire up use cases with implementations
4. ✅ **Input Validation** - Check request format (not business rules)
5. ✅ **Format Responses** - Transform domain objects to API format
6. ❌ **No Business Logic** - Delegate everything to use cases
7. ❌ **No Direct DB Access** - Always go through use cases

## Testing Rules

### Rule #1: Always Run Tests After Changes

**CRITICAL: Run `npm test` after ANY code modification.**

**When to Run Tests:**
- ✅ After editing any `.ts` file
- ✅ After adding new features
- ✅ After refactoring
- ✅ After fixing bugs
- ✅ Before committing code
- ✅ Before creating pull requests
- ✅ After merging branches

**Test-Driven Development (TDD) Flow:**
```
1. Write failing test (RED)
   ↓
2. Write minimal code to pass (GREEN)
   ↓
3. Refactor with confidence (REFACTOR)
   ↓
4. Run tests again
   ↓
5. Commit only if tests pass
```

### Testing Strategy

**Test Pyramid:**
```
        ┌─────────┐
        │   E2E   │  ← Few (slow, brittle)
        ├─────────┤
        │Integration│ ← Some (medium speed)
        ├─────────┤
        │   Unit   │  ← Many (fast, reliable)
        └─────────┘
```

**Rules:**
1. ✅ **Test Business Logic Heavily** - Domain layer = 100% coverage
2. ✅ **Test Use Cases** - Application layer = 90%+ coverage
3. ✅ **Mock Infrastructure** - Use in-memory implementations
4. ✅ **Descriptive Test Names** - Should read like documentation
5. ✅ **Arrange-Act-Assert Pattern** - Clear test structure
6. ✅ **Independent Tests** - No test depends on another
7. ✅ **Fast Tests** - Unit tests should run in milliseconds
8. ❌ **Don't Test Infrastructure** - Focus on behavior, not implementation

**Example (Good Test):**
```typescript
describe('OTP Generation for Delivery', () => {
  beforeEach(() => {
    // Arrange - Setup
    otpRepository = new InMemoryOTPRepository();
    generateOTPUseCase = new GenerateOTP(otpRepository);
  });

  test('should generate a 4-6 digit OTP associated with order ID', () => {
    // Arrange
    const orderId = 'order-123';

    // Act
    const otp = generateOTPUseCase.execute(orderId);

    // Assert
    assert.ok(otp.length >= 4 && otp.length <= 6);
    const savedOTP = otpRepository.findByOrderId(orderId);
    assert.strictEqual(savedOTP?.code, otp);
  });
});
```

## TypeScript-Specific Rules

### Type Safety Rules

1. ✅ **Enable Strict Mode** - `"strict": true` in tsconfig.json
2. ✅ **Explicit Return Types** - Always declare function return types
3. ✅ **No `any` Type** - Use `unknown` or proper types
4. ✅ **Interface Segregation** - Small, focused interfaces
5. ✅ **Use Union Types** - `string | null` instead of optional chaining abuse
6. ✅ **Readonly by Default** - Immutability prevents bugs
7. ✅ **Type Exports** - Export types alongside implementations
8. ❌ **No Type Assertions** - Avoid `as` unless absolutely necessary
9. ❌ **No `@ts-ignore`** - Fix the type error instead

**Example (Good):**
```typescript
// Good: Explicit types
export interface IOTPRepository {
  save(otp: OTP): void;
  findByOrderId(orderId: string): OTP | null;
  delete(orderId: string): void;
}

// Bad: Implicit any
export interface IOTPRepository {
  save(otp);  // ❌ 'otp' has implicit 'any' type
  findByOrderId(orderId);  // ❌ Missing return type
}
```

## Project Organization Rules

### File Naming Conventions

1. ✅ **PascalCase for Classes** - `GenerateOTP.ts`, `OTPRepository.ts`
2. ✅ **Match Class Names** - File name = Class name
3. ✅ **Descriptive Names** - Name describes purpose, not pattern
4. ✅ **One Export per File** - Single responsibility
5. ❌ **No Generic Names** - Avoid `utils.ts`, `helpers.ts`, `common.ts`

### Import Rules

1. ✅ **Absolute Paths** - Use path aliases when possible
2. ✅ **Import Order** - External → Internal → Relative
3. ✅ **Named Imports** - `import { OTP } from '...'`
4. ✅ **Import Interfaces** - `import type { ... }` for types only
5. ❌ **No Circular Imports** - Refactor to break cycles
6. ❌ **No Wildcard Imports** - Avoid `import * as ...`

**Example (Good):**
```typescript
// External dependencies
import { describe, test } from 'node:test';
import assert from 'node:assert';

// Domain imports
import { OTP } from '../domain/entities/OTP';
import type { IOTPRepository } from '../domain/repositories/OTPRepository';

// Infrastructure imports
import { InMemoryOTPRepository } from '../infrastructure/repositories/InMemoryOTPRepository';
```

## Git Workflow Rules

### Branching Strategy

1. ✅ **Feature Branches** - One branch per feature/fix
2. ✅ **Descriptive Names** - `feature/otp-validation`, `fix/expiration-bug`
3. ✅ **Small Commits** - Atomic, focused changes
4. ✅ **Commit After Tests Pass** - Never commit failing code
5. ✅ **Run Tests Before Push** - `npm test` before `git push`

### Commit Message Rules

1. ✅ **Imperative Mood** - "Add OTP validation" not "Added OTP validation"
2. ✅ **Describe Why** - Not just what changed, but why
3. ✅ **Reference Issues** - Link to Linear/Jira tickets
4. ✅ **Co-Author AI** - Credit Claude when appropriate

**Example (Good):**
```
Add OTP expiration validation

Implement isExpired() method in OTP entity to check if OTP
has passed its validity period. This prevents users from
using expired OTPs for delivery confirmation.

Fixes: SPO-10

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

## Code Quality Rules

### SOLID Principles in Practice

**Single Responsibility Principle (SRP)**
- ✅ Each class/function has ONE reason to change
- ✅ OTP entity handles OTP logic only
- ✅ Repository handles persistence only
- ❌ Don't mix validation with persistence

**Open/Closed Principle (OCP)**
- ✅ Open for extension via interfaces
- ✅ Closed for modification (use inheritance/composition)
- ✅ Add new repository implementations without changing use cases

**Liskov Substitution Principle (LSP)**
- ✅ Any `IOTPRepository` implementation is interchangeable
- ✅ Mocks behave like real implementations
- ❌ Don't violate interface contracts

**Interface Segregation Principle (ISP)**
- ✅ Small, focused interfaces
- ✅ Clients don't depend on unused methods
- ❌ Avoid "god interfaces" with 20+ methods

**Dependency Inversion Principle (DIP)**
- ✅ Depend on abstractions (interfaces), not concretions
- ✅ High-level modules don't depend on low-level modules
- ✅ Both depend on abstractions

## Session-Specific Rules (Learned)

### Rule: Step-by-Step Execution

**Context:** Using `steps/*.md` files for guided development

**Rules:**
1. ✅ **Read step file** - Parse instructions from `steps/N.md`
2. ✅ **Execute atomically** - Complete one step fully
3. ✅ **Verify before proceeding** - Run tests after each step
4. ✅ **Document progress** - Update or create docs as needed
5. ✅ **Sequential execution** - Don't skip steps

### Rule: Documentation as Code

**Rules:**
1. ✅ **Document architecture decisions** - Create ADR files
2. ✅ **Update after migrations** - Keep docs in sync with code
3. ✅ **Architecture diagrams** - Use ASCII art for clarity
4. ✅ **Examples in docs** - Show good vs bad code
5. ✅ **Markdown for all docs** - Consistent format

### Rule: Migration Strategy

**Rules:**
1. ✅ **Create feature branch** - Never migrate on main
2. ✅ **Bottom-up approach** - Domain → Application → Infrastructure
3. ✅ **Convert one layer at a time** - Systematic progression
4. ✅ **Delete old files** - Remove .js after creating .ts
5. ✅ **Update configs** - package.json, tsconfig.json, etc.
6. ✅ **Test at each step** - Verify migration didn't break anything
7. ✅ **Document the process** - Create migration guide

### Rule: AI-Assisted Development

**Rules:**
1. ✅ **Explicit instructions** - Clear, specific requests
2. ✅ **Verify AI output** - Always run tests
3. ✅ **Incremental changes** - Small, reviewable steps
4. ✅ **Credit appropriately** - Co-author commits
5. ✅ **Learn from patterns** - Understand, don't just copy

## Checklist: Before Committing Code

```
□ All tests passing (npm test)
□ Code follows Clean Architecture layers
□ No business logic in infrastructure
□ No infrastructure dependencies in domain
□ TypeScript strict mode satisfied
□ No 'any' types (without justification)
□ Functions have explicit return types
□ Classes/interfaces properly exported
□ Descriptive variable/function names
□ Documentation updated (if needed)
□ No console.log statements
□ No commented-out code
□ Git diff reviewed
□ Commit message is descriptive
```

## Quick Reference

**Golden Rules:**
1. 🏗️ **Dependencies point inward** - Never import outer layers into inner layers
2. 🧪 **Test after every change** - `npm test` is your safety net
3. 🎯 **Business logic in domain** - Keep use cases thin, entities rich
4. 🔌 **Inject dependencies** - Never hardcode implementations
5. 📝 **Screaming architecture** - Structure reveals intent
6. 🚫 **No framework in core** - Domain and application are framework-agnostic
7. ✅ **Type everything** - TypeScript strict mode prevents bugs
8. 🔄 **Refactor with tests** - Green tests = safe to refactor

---

**Version:** 1.0
**Last Updated:** 2025-10-02
**Status:** Living Document (update as project evolves)
