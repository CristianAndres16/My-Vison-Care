export const CODIGOS_CIE10_OPTOMETRIA = [
  // Trastornos de la refracción y acomodación (H52)
  { codigo: "H52.0", nombre: "Hipermetropía" },
  { codigo: "H52.1", nombre: "Miopía" },
  { codigo: "H52.2", nombre: "Astigmatismo" },
  { codigo: "H52.4", nombre: "Presbicia" },
  // Alteraciones visuales y otros diagnósticos comunes (H00 - H53)
  { codigo: "H53.0", nombre: "Ambliopía ex anopsia (ojo perezoso)" },
  { codigo: "H53.1", nombre: "Alteraciones visuales subjetivas (astenopía / fatiga visual)" },
  { codigo: "H00.1", nombre: "Calacio (chalazión)" },
  { codigo: "H04.1", nombre: "Síndrome de ojo seco / Otros trastornos de la glándula lagrimal" },
  { codigo: "H10.9", nombre: "Conjuntivitis, no especificada" },
  { codigo: "H11.0", nombre: "Pterigión" },
  { codigo: "H18.6", nombre: "Queratocono" },
  { codigo: "H25.9", nombre: "Catarata senil, no especificada" },
  { codigo: "H40.1", nombre: "Glaucoma primario de ángulo abierto" },
  { codigo: "H50.0", nombre: "Estrabismo concomitante convergente (endotropía)" }
];

export function mostrarCodigoCie10(codigo) {
  return codigo.replace(/\./g, "")
}

export function normalizarBusquedaCie10(valor) {
  return valor.toLowerCase().replace(/[.\s]/g, "")
}