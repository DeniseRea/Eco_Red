-- Datos del piloto. Coordenadas APROXIMADAS: se reemplazan con el levantamiento real del barrio.
insert into public.sectors (id, name, center_lat, center_lng, meeting_point_name, meeting_point_lat, meeting_point_lng, risk_level)
values
  ('la-vicentina', 'La Vicentina', -0.2150, -78.4940, 'Parque de La Vicentina', -0.2163, -78.4925, 'alto'),
  ('itchimbia', 'Itchimbía', -0.2205, -78.5010, 'Parque Itchimbía (explanada)', -0.2196, -78.5030, 'medio')
on conflict (id) do update set
  name = excluded.name,
  center_lat = excluded.center_lat,
  center_lng = excluded.center_lng,
  meeting_point_name = excluded.meeting_point_name,
  meeting_point_lat = excluded.meeting_point_lat,
  meeting_point_lng = excluded.meeting_point_lng;
