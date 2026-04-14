import { PropertyPropertyType, PropertyJudicialStatus } from "@workspace/api-client-react";

export const PROPERTY_TYPES: Record<PropertyPropertyType, string> = {
  [PropertyPropertyType.casa]: "Casa",
  [PropertyPropertyType.departamento]: "Departamento",
  [PropertyPropertyType.terreno]: "Terreno",
  [PropertyPropertyType.local_comercial]: "Local Comercial",
  [PropertyPropertyType.oficina]: "Oficina",
  [PropertyPropertyType.bodega]: "Bodega",
};

export const JUDICIAL_STATUSES: Record<PropertyJudicialStatus, string> = {
  [PropertyJudicialStatus.en_proceso]: "En Proceso",
  [PropertyJudicialStatus.adjudicado]: "Adjudicado",
  [PropertyJudicialStatus.escriturado]: "Escriturado",
  [PropertyJudicialStatus.entrega_inmediata]: "Entrega Inmediata",
};
