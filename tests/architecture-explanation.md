# Implementación OTP - Clean Architecture

## Estructura implementada

Se implementó la función `generateOTP` siguiendo **Clean Architecture** y **Screaming Architecture**.

### 1. **Domain Layer** (`src/domain/`)

#### `entities/OTP.js`

Entidad de dominio que representa un OTP con lógica de negocio:

- Validación de código
- Verificación de expiración
- Métodos: `isExpired()`, `isValid(codeToValidate)`

#### `repositories/OTPRepository.js`

Interfaz del repositorio (contrato) que define:

- `save(otp)`
- `findByOrderId(orderId)`
- `delete(orderId)`

### 2. **Application Layer** (`src/application/`)

#### `use-cases/GenerateOTP.js`

Caso de uso que orquesta la generación del OTP:

- Genera código aleatorio de 4-6 dígitos
- Calcula tiempo de expiración (15 minutos por defecto)
- Crea entidad OTP
- Guarda en repositorio mediante inyección de dependencias

### 3. **Infrastructure Layer** (`src/infrastructure/`)

#### `repositories/InMemoryOTPRepository.js`

Implementación concreta del repositorio usando un `Map` en memoria:

- Extiende la interfaz `OTPRepository`
- Métodos: `save()`, `findByOrderId()`, `delete()`, `clear()`

### 4. **Tests** (`tests/`)

#### `otp.test.js`

Tests actualizados para usar la arquitectura limpia:

- Usa inyección de dependencias
- `beforeEach` resetea el repositorio entre tests
- Importa use case y repositorio concreto

## Principios aplicados

✅ **Separación de capas**: Domain, Application, Infrastructure
✅ **Inversión de dependencias**: Use case depende de interfaz, no de implementación
✅ **Screaming Architecture**: Los nombres de carpetas gritan el dominio ("OTP", "GenerateOTP")
✅ **Testability**: Fácil de probar con mocks/in-memory

## Resultado

Todos los tests pasan: **6/6 ✅**

## Flujo de ejecución

```
Test
  ↓
GenerateOTP (Use Case)
  ↓
OTPRepository (Interface)
  ↓
InMemoryOTPRepository (Implementation)
  ↓
OTP (Domain Entity)
```

## Ventajas de esta arquitectura

1. **Independencia de frameworks**: La lógica de negocio no depende de tecnologías específicas
2. **Testeable**: Fácil de probar cada capa de forma aislada
3. **Mantenible**: Cambios en una capa no afectan a otras
4. **Escalable**: Se puede cambiar la implementación del repositorio (PostgreSQL, MongoDB, etc.) sin tocar el use case
5. **Clara intención**: La estructura del proyecto comunica claramente qué hace el sistema
