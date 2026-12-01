const patronUuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function esUuidValido(valor) {
  return typeof valor === "string" && patronUuid.test(valor)
}

function parsearEnteroPositivo(valor, predeterminado) {
  if (valor === undefined) {
    return predeterminado
  }

  if (typeof valor !== "string" || !/^[1-9]\d*$/.test(valor)) {
    return null
  }

  const numero = Number(valor)
  return Number.isSafeInteger(numero) ? numero : null
}

export { esUuidValido, parsearEnteroPositivo }
