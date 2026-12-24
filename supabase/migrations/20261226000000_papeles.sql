-- Un papel que el cliente todavía no ha traído. Sale en el resumen para la llamada.
alter type public.tipo_plazo add value if not exists 'papel';
