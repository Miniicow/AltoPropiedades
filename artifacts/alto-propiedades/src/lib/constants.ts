import { PropertyPropertyType, PropertyJudicialStatus } from "@workspace/api-client-react";

export const PROPERTY_TYPES: Record<PropertyPropertyType, string> = {
  [PropertyPropertyType.casa]: "Casa",
  [PropertyPropertyType.departamento]: "Departamento",
  [PropertyPropertyType.terreno]: "Terreno",
  [PropertyPropertyType.local_comercial]: "Local Comercial",
  [PropertyPropertyType.oficina]: "Oficina",
  [PropertyPropertyType.bodega]: "Bodega",
  [PropertyPropertyType.edificio]: "Edificio",
  [PropertyPropertyType.nave_industrial]: "Nave Industrial",
  [PropertyPropertyType.hotel]: "Hotel",
  [PropertyPropertyType.mixto]: "Mixto",
  [PropertyPropertyType.rancho]: "Rancho",
};

export const JUDICIAL_STATUSES: Record<PropertyJudicialStatus, string> = {
  [PropertyJudicialStatus.en_proceso]: "En Proceso de Litigio",
  [PropertyJudicialStatus.adjudicado]: "Adjudicado",
  [PropertyJudicialStatus.escriturado]: "Escriturado",
  [PropertyJudicialStatus.entrega_inmediata]: "Escriturado y Entrega Inmediata",
  [PropertyJudicialStatus.en_ejecucion_fideicomiso]: "En Ejecución de Fideicomiso",
};
