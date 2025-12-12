export interface Tag {
  id: string; // uuid v4
  name: string;
  color: string; // hex (#FF5722)
  icon?: string; // emoji o nombre de icono opcional
  createdAt: number;
}