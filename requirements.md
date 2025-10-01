Feature: Validación segura
Background:
Given existe un pedido
And et pedido tiene un
de entrega mediante OTP (One-Time Password) por
con estado "En Reparto"
número de teléfono de destinatario válido
Scenario: Generación de OTP al entrar en entrega
When el pedido pasa a "En Reparto" o et repartidor está próximo a la direcciór
Then el sistema genera un OTP de 4 a 6 dígitos asociado al ID del pedido
And et OTP tiene una vigencia limitada
