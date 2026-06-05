import { PropertyPropertyType, PropertyJudicialStatus, CreatePropertyBodyProductoVenta, PropertyStatus } from "@workspace/api-client-react";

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

export const PROPERTY_STATUSES: Record<PropertyStatus, string> = {
  [PropertyStatus.activo]: "Activo",
  [PropertyStatus.vendido]: "Vendido",
};

export const PRODUCTO_VENTA: Record<NonNullable<CreatePropertyBodyProductoVenta>, string> = {
  [CreatePropertyBodyProductoVenta.cesion_derechos_litigiosa]: "Cesión de Derechos Litigiosa",
  [CreatePropertyBodyProductoVenta.cesion_derechos_adjudicatarios]: "Cesión de Derechos Adjudicatarios",
  [CreatePropertyBodyProductoVenta.cesion_derechos_fideicomisarios]: "Cesión de Derechos Fideicomisarios",
  [CreatePropertyBodyProductoVenta.cesion_derechos_credito_cobro_fideicomisarios]: "Cesión de Derechos de Crédito, Cobro y Fideicomisarios",
  [CreatePropertyBodyProductoVenta.cesion_derechos_credito_litigio_fideicomisarios]: "Cesión de Derechos de Crédito, Litigio y Fideicomisarios",
  [CreatePropertyBodyProductoVenta.compraventa_sin_posesion]: "Compraventa sin Posesión",
  [CreatePropertyBodyProductoVenta.compraventa_con_posesion]: "Compraventa con Posesión",
};
