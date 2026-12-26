
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "actuaciones": {
                  Row: {
                    "autor_id": string | null,"creado_en": string,"despacho_id": string,"expediente_id": string,"fecha": string,"id": string,"texto": string,"tipo": Database["public"]['Enums']["tipo_actuacion"]
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"creado_en"?: string,"despacho_id"?: string,"expediente_id": string,"fecha"?: string,"id"?: string,"texto": string,"tipo": Database["public"]['Enums']["tipo_actuacion"]
                  }
                  Update: {
                    "autor_id"?: string | null,"creado_en"?: string,"despacho_id"?: string,"expediente_id"?: string,"fecha"?: string,"id"?: string,"texto"?: string,"tipo"?: Database["public"]['Enums']["tipo_actuacion"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "actuaciones_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "actuaciones_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "actuaciones_expediente_id_despacho_id_fkey"
      columns: ["expediente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "expedientes"
      referencedColumns: ["id","despacho_id"]
    }
                  ]
                },"clientes": {
                  Row: {
                    "actualizado_en": string,"busqueda": string,"conflicto_revisado_en": string | null,"consentimiento_en": string | null,"contacto": string | null,"creado_en": string,"despacho_id": string,"direccion": string | null,"email": string | null,"estado": Database["public"]['Enums']["estado_cliente"],"horario": string | null,"id": string,"nacido_en": string | null,"nif": string | null,"nombre": string,"notas": string | null,"origen": string | null,"telefono": string | null,"tipo": Database["public"]['Enums']["tipo_cliente"]
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"busqueda"?: never,"conflicto_revisado_en"?: string | null,"consentimiento_en"?: string | null,"contacto"?: string | null,"creado_en"?: string,"despacho_id"?: string,"direccion"?: string | null,"email"?: string | null,"estado"?: Database["public"]['Enums']["estado_cliente"],"horario"?: string | null,"id"?: string,"nacido_en"?: string | null,"nif"?: string | null,"nombre": string,"notas"?: string | null,"origen"?: string | null,"telefono"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_cliente"]
                  }
                  Update: {
                    "actualizado_en"?: string,"busqueda"?: never,"conflicto_revisado_en"?: string | null,"consentimiento_en"?: string | null,"contacto"?: string | null,"creado_en"?: string,"despacho_id"?: string,"direccion"?: string | null,"email"?: string | null,"estado"?: Database["public"]['Enums']["estado_cliente"],"horario"?: string | null,"id"?: string,"nacido_en"?: string | null,"nif"?: string | null,"nombre"?: string,"notas"?: string | null,"origen"?: string | null,"telefono"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_cliente"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "clientes_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    }
                  ]
                },"despachos": {
                  Row: {
                    "color": Database["public"]['Enums']["fondo"],"creado_en": string,"id": string,"logo_en": string | null,"nombre": string,"recibe_solicitudes": boolean,"saludo": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: Database["public"]['Enums']["fondo"],"creado_en"?: string,"id"?: string,"logo_en"?: string | null,"nombre": string,"recibe_solicitudes"?: boolean,"saludo"?: string | null
                  }
                  Update: {
                    "color"?: Database["public"]['Enums']["fondo"],"creado_en"?: string,"id"?: string,"logo_en"?: string | null,"nombre"?: string,"recibe_solicitudes"?: boolean,"saludo"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"documentos": {
                  Row: {
                    "busqueda": string,"cliente_id": string,"creado_en": string,"despacho_id": string,"estado": Database["public"]['Enums']["estado_documento"],"expediente_id": string | null,"id": string,"nombre": string,"ruta": string,"subido_por": string | null,"tamano": number
                  }
                  ComputedFields: never
                  Insert: {
                    "busqueda"?: never,"cliente_id": string,"creado_en"?: string,"despacho_id"?: string,"estado"?: Database["public"]['Enums']["estado_documento"],"expediente_id"?: string | null,"id"?: string,"nombre": string,"ruta"?: never,"subido_por"?: string | null,"tamano": number
                  }
                  Update: {
                    "busqueda"?: never,"cliente_id"?: string,"creado_en"?: string,"despacho_id"?: string,"estado"?: Database["public"]['Enums']["estado_documento"],"expediente_id"?: string | null,"id"?: string,"nombre"?: string,"ruta"?: never,"subido_por"?: string | null,"tamano"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "documentos_cliente_id_despacho_id_fkey"
      columns: ["cliente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id","despacho_id"]
    },{
      foreignKeyName: "documentos_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documentos_expediente_id_cliente_id_despacho_id_fkey"
      columns: ["expediente_id","cliente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "expedientes"
      referencedColumns: ["id","cliente_id","despacho_id"]
    },{
      foreignKeyName: "documentos_subido_por_fkey"
      columns: ["subido_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"expedientes": {
                  Row: {
                    "abierto_en": string,"actualizado_en": string,"autos": string | null,"busqueda": string,"cliente_id": string,"contrario": string | null,"creado_en": string,"descripcion": string | null,"despacho_id": string,"estado": Database["public"]['Enums']["estado_expediente"],"fase": Database["public"]['Enums']["fase_expediente"],"honorarios": string | null,"id": string,"juzgado": string | null,"materia": Database["public"]['Enums']["materia"],"nig": string | null,"pretension": string | null,"procedimiento": string | null,"referencia": string,"titulo": string,"proximo_plazo": string | null
                  }
                  ComputedFields: "proximo_plazo"
                  Insert: {
                    "abierto_en"?: string,"actualizado_en"?: string,"autos"?: string | null,"busqueda"?: never,"cliente_id": string,"contrario"?: string | null,"creado_en"?: string,"descripcion"?: string | null,"despacho_id"?: string,"estado"?: Database["public"]['Enums']["estado_expediente"],"fase"?: Database["public"]['Enums']["fase_expediente"],"honorarios"?: string | null,"id"?: string,"juzgado"?: string | null,"materia": Database["public"]['Enums']["materia"],"nig"?: string | null,"pretension"?: string | null,"procedimiento"?: string | null,"referencia"?: string,"titulo": string
                  }
                  Update: {
                    "abierto_en"?: string,"actualizado_en"?: string,"autos"?: string | null,"busqueda"?: never,"cliente_id"?: string,"contrario"?: string | null,"creado_en"?: string,"descripcion"?: string | null,"despacho_id"?: string,"estado"?: Database["public"]['Enums']["estado_expediente"],"fase"?: Database["public"]['Enums']["fase_expediente"],"honorarios"?: string | null,"id"?: string,"juzgado"?: string | null,"materia"?: Database["public"]['Enums']["materia"],"nig"?: string | null,"pretension"?: string | null,"procedimiento"?: string | null,"referencia"?: string,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "expedientes_cliente_id_despacho_id_fkey"
      columns: ["cliente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id","despacho_id"]
    },{
      foreignKeyName: "expedientes_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    }
                  ]
                },"invitaciones": {
                  Row: {
                    "anulada_en": string | null,"caduca_en": string,"cliente_id": string | null,"creado_en": string,"despacho_id": string,"id": string,"nombre": string,"papel": Database["public"]['Enums']["papel"],"resumen": string,"solicitud_id": string | null,"usada_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "anulada_en"?: string | null,"caduca_en"?: string,"cliente_id"?: string | null,"creado_en"?: string,"despacho_id": string,"id"?: string,"nombre": string,"papel": Database["public"]['Enums']["papel"],"resumen": string,"solicitud_id"?: string | null,"usada_en"?: string | null
                  }
                  Update: {
                    "anulada_en"?: string | null,"caduca_en"?: string,"cliente_id"?: string | null,"creado_en"?: string,"despacho_id"?: string,"id"?: string,"nombre"?: string,"papel"?: Database["public"]['Enums']["papel"],"resumen"?: string,"solicitud_id"?: string | null,"usada_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "invitaciones_cliente_id_despacho_id_fkey"
      columns: ["cliente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id","despacho_id"]
    },{
      foreignKeyName: "invitaciones_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invitaciones_solicitud_id_fkey"
      columns: ["solicitud_id"]
isOneToOne: false
      referencedRelation: "solicitudes"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "activo": boolean,"avisar_por": Database["public"]['Enums']["canal_aviso"] | null,"aviso_dias": number,"cliente_id": string | null,"colegiacion": string | null,"compartida": boolean,"creado_en": string,"despacho_id": string,"especialidad": string | null,"fondo": Database["public"]['Enums']["fondo"] | null,"foto_en": string | null,"id": string,"letra": Database["public"]['Enums']["tamano_letra"],"nombre": string,"orden": Database["public"]['Enums']["orden_carpetas"],"papel": Database["public"]['Enums']["papel"],"presencia": Database["public"]['Enums']["presencia"],"presentacion": string | null,"suplente_id": string | null,"telefono": string | null,"trato": string | null,"vuelta_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"avisar_por"?: Database["public"]['Enums']["canal_aviso"] | null,"aviso_dias"?: number,"cliente_id"?: string | null,"colegiacion"?: string | null,"compartida"?: boolean,"creado_en"?: string,"despacho_id": string,"especialidad"?: string | null,"fondo"?: Database["public"]['Enums']["fondo"] | null,"foto_en"?: string | null,"id": string,"letra"?: Database["public"]['Enums']["tamano_letra"],"nombre": string,"orden"?: Database["public"]['Enums']["orden_carpetas"],"papel"?: Database["public"]['Enums']["papel"],"presencia"?: Database["public"]['Enums']["presencia"],"presentacion"?: string | null,"suplente_id"?: string | null,"telefono"?: string | null,"trato"?: string | null,"vuelta_en"?: string | null
                  }
                  Update: {
                    "activo"?: boolean,"avisar_por"?: Database["public"]['Enums']["canal_aviso"] | null,"aviso_dias"?: number,"cliente_id"?: string | null,"colegiacion"?: string | null,"compartida"?: boolean,"creado_en"?: string,"despacho_id"?: string,"especialidad"?: string | null,"fondo"?: Database["public"]['Enums']["fondo"] | null,"foto_en"?: string | null,"id"?: string,"letra"?: Database["public"]['Enums']["tamano_letra"],"nombre"?: string,"orden"?: Database["public"]['Enums']["orden_carpetas"],"papel"?: Database["public"]['Enums']["papel"],"presencia"?: Database["public"]['Enums']["presencia"],"presentacion"?: string | null,"suplente_id"?: string | null,"telefono"?: string | null,"trato"?: string | null,"vuelta_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "perfiles_cliente_id_despacho_id_fkey"
      columns: ["cliente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id","despacho_id"]
    },{
      foreignKeyName: "perfiles_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "perfiles_suplente_id_despacho_id_fkey"
      columns: ["suplente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id","despacho_id"]
    }
                  ]
                },"plazos": {
                  Row: {
                    "creado_en": string,"despacho_id": string,"expediente_id": string,"fecha": string,"hecho": boolean,"hecho_en": string | null,"hecho_por": string | null,"hora": string | null,"id": string,"tipo": Database["public"]['Enums']["tipo_plazo"],"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"despacho_id"?: string,"expediente_id": string,"fecha": string,"hecho"?: boolean,"hecho_en"?: string | null,"hecho_por"?: string | null,"hora"?: string | null,"id"?: string,"tipo"?: Database["public"]['Enums']["tipo_plazo"],"titulo": string
                  }
                  Update: {
                    "creado_en"?: string,"despacho_id"?: string,"expediente_id"?: string,"fecha"?: string,"hecho"?: boolean,"hecho_en"?: string | null,"hecho_por"?: string | null,"hora"?: string | null,"id"?: string,"tipo"?: Database["public"]['Enums']["tipo_plazo"],"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plazos_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plazos_expediente_id_despacho_id_fkey"
      columns: ["expediente_id","despacho_id"]
isOneToOne: false
      referencedRelation: "expedientes"
      referencedColumns: ["id","despacho_id"]
    },{
      foreignKeyName: "plazos_hecho_por_fkey"
      columns: ["hecho_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"solicitudes": {
                  Row: {
                    "colegiacion": string | null,"correo": string | null,"creado_en": string,"despacho_id": string,"estado": Database["public"]['Enums']["estado_solicitud"],"horario": string | null,"id": string,"motivo": string | null,"nombre": string,"papel": Database["public"]['Enums']["papel"],"respondida_en": string | null,"respondida_por": string | null,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "colegiacion"?: string | null,"correo"?: string | null,"creado_en"?: string,"despacho_id": string,"estado"?: Database["public"]['Enums']["estado_solicitud"],"horario"?: string | null,"id"?: string,"motivo"?: string | null,"nombre": string,"papel": Database["public"]['Enums']["papel"],"respondida_en"?: string | null,"respondida_por"?: string | null,"telefono"?: string | null
                  }
                  Update: {
                    "colegiacion"?: string | null,"correo"?: string | null,"creado_en"?: string,"despacho_id"?: string,"estado"?: Database["public"]['Enums']["estado_solicitud"],"horario"?: string | null,"id"?: string,"motivo"?: string | null,"nombre"?: string,"papel"?: Database["public"]['Enums']["papel"],"respondida_en"?: string | null,"respondida_por"?: string | null,"telefono"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "solicitudes_despacho_id_fkey"
      columns: ["despacho_id"]
isOneToOne: false
      referencedRelation: "despachos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "solicitudes_respondida_por_fkey"
      columns: ["respondida_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "documentos_listos": {
                  Row: {
                    "busqueda": string | null,"cliente": string,"cliente_id": string,"creado_en": string,"expediente": string | null,"expediente_id": string | null,"id": string,"nombre": string,"ruta": string,"tamano": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"expedientes_buscables": {
                  Row: {
                    "actualizado_en": string,"busqueda": string | null,"cliente": string,"estado": Database["public"]['Enums']["estado_expediente"],"id": string,"materia": Database["public"]['Enums']["materia"],"referencia": string,"titulo": string
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "aceptar_solicitud":
{ Args: { "solicitud": string }; Returns: string
                           },
"anular_invitacion":
{ Args: { "invitacion": string }; Returns: undefined
                           },
"cambiar_acceso":
{ Args: { "permitir": boolean,"persona": string }; Returns: undefined
                           },
"canjear_codigo":
{ Args: { "codigo": string,"persona": string }; Returns: boolean
                           },
"guardar_mi_ficha":
{ Args: { "contacto": string,"direccion": string,"email": string,"horario": string,"nacido_en": string,"nif": string,"nombre": string,"telefono": string }; Returns: undefined
                           },
"he_entrado":
{ Args: { "ip": string }; Returns: undefined
                           },
"invitar":
{ Args: { "ficha"?: string,"para": Database["public"]['Enums']["papel"],"persona": string }; Returns: string
                           },
"latido":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"mi_equipo":
{ Args: Record<PropertyKey, never>; Returns: {
              "colegiacion": string,"especialidad": string,"foto_en": string,"id": string,"nombre": string,"presencia": Database["public"]['Enums']["presencia"],"presentacion": string,"suplente": string,"suplente_telefono": string,"telefono": string,"vuelta_en": string
            }[]
                           },
"mi_ficha":
{ Args: Record<PropertyKey, never>; Returns: {
              "contacto": string,"direccion": string,"email": string,"horario": string,"nacido_en": string,"nif": string,"telefono": string,"tipo": Database["public"]['Enums']["tipo_cliente"]
            }[]
                           },
"mirar_codigo":
{ Args: { "codigo": string }; Returns: {
              "color": Database["public"]['Enums']["fondo"],"despacho": string,"despacho_id": string,"logo_en": string,"nombre": string,"papel": Database["public"]['Enums']["papel"],"saludo": string
            }[]
                           },
"mis_asuntos":
{ Args: Record<PropertyKey, never>; Returns: {
              "estado": Database["public"]['Enums']["estado_expediente"],"fase": Database["public"]['Enums']["fase_expediente"],"id": string,"materia": Database["public"]['Enums']["materia"],"referencia": string,"titulo": string
            }[]
                           },
"pedir_acceso":
{ Args: { "colegiacion"?: string,"correo"?: string,"horario"?: string,"motivo"?: string,"nombre": string,"para": Database["public"]['Enums']["papel"],"telefono"?: string }; Returns: undefined
                           },
"proximo_plazo":
{ Args: { "expediente": Omit<Database["public"]['Tables']["expedientes"]['Row'], Database["public"]['Tables']["expedientes"]['ComputedFields']> }; Returns: string
                           },
"puede_entrar":
{ Args: { "correo": string,"ip": string }; Returns: boolean
                           },
"rechazar_solicitud":
{ Args: { "deshacer"?: boolean,"solicitud": string }; Returns: undefined
                           },
"renovar_invitacion":
{ Args: { "invitacion": string }; Returns: string
                           }
          }
          Enums: {
            "canal_aviso": "correo"|"llamada"|"ambos","estado_cliente": "activo"|"potencial"|"inactivo","estado_documento": "pendiente"|"listo","estado_expediente": "abierto"|"cerrado"|"archivado","estado_solicitud": "pendiente"|"aceptada"|"rechazada","fase_expediente": "estudio"|"reclamacion"|"demanda"|"juicio"|"sentencia","fondo": "noche"|"bosque"|"vino"|"grafito","materia": "laboral"|"familia"|"civil"|"penal"|"administrativo"|"otra","orden_carpetas": "movimiento"|"plazo"|"materia","papel": "administracion"|"abogado"|"cliente","presencia": "en_linea"|"no_disponible"|"vacaciones","tamano_letra": "normal"|"grande"|"enorme","tipo_actuacion": "llamada"|"correo"|"reunion"|"escrito"|"nota"|"fase","tipo_cliente": "fisica"|"juridica","tipo_plazo": "plazo"|"vista"|"tarea"|"papel"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "canal_aviso": ["correo", "llamada", "ambos"],"estado_cliente": ["activo", "potencial", "inactivo"],"estado_documento": ["pendiente", "listo"],"estado_expediente": ["abierto", "cerrado", "archivado"],"estado_solicitud": ["pendiente", "aceptada", "rechazada"],"fase_expediente": ["estudio", "reclamacion", "demanda", "juicio", "sentencia"],"fondo": ["noche", "bosque", "vino", "grafito"],"materia": ["laboral", "familia", "civil", "penal", "administrativo", "otra"],"orden_carpetas": ["movimiento", "plazo", "materia"],"papel": ["administracion", "abogado", "cliente"],"presencia": ["en_linea", "no_disponible", "vacaciones"],"tamano_letra": ["normal", "grande", "enorme"],"tipo_actuacion": ["llamada", "correo", "reunion", "escrito", "nota", "fase"],"tipo_cliente": ["fisica", "juridica"],"tipo_plazo": ["plazo", "vista", "tarea", "papel"]
          }
        }
} as const
