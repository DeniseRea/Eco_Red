-- Datos del piloto (OSM, © OpenStreetMap contributors). Puntos de encuentro: propuesta a validar.
insert into public.sectors (id, name, center_lat, center_lng, meeting_point_name, meeting_point_lat, meeting_point_lng, risk_level)
values
  ('la-vicentina', 'La Vicentina', -0.217506, -78.489135, 'Parque de La Vicentina', -0.21644, -78.48807, 'alto'),
  ('itchimbia', 'Itchimbía', -0.224131, -78.498081, 'Explanada del Palacio de Cristal (Parque Itchimbía)', -0.21996, -78.50207, 'medio')
on conflict (id) do update set
  name = excluded.name,
  center_lat = excluded.center_lat,
  center_lng = excluded.center_lng,
  meeting_point_name = excluded.meeting_point_name,
  meeting_point_lat = excluded.meeting_point_lat,
  meeting_point_lng = excluded.meeting_point_lng;
