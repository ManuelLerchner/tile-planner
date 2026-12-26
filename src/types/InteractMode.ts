import CropSquareIcon from "@mui/icons-material/CropSquare";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import StickyNote2Icon from "@mui/icons-material/StickyNote2";
import StraightenIcon from "@mui/icons-material/Straighten";
import TextureIcon from "@mui/icons-material/Texture";
import TimelineIcon from "@mui/icons-material/Timeline";
import DeleteIcon from "@mui/icons-material/Delete";
import OpenWithIcon from "@mui/icons-material/OpenWith";
import PanToolIcon from "@mui/icons-material/PanTool";

export type InteractTool = {
  name:
    | "Hand"
    | "Wall"
    | "Rectangle"
    | "Cutout"
    | "Door"
    | "Measure"
    | "Note"
    | "Delete"
    | "Align";
  icon: React.ElementType;
};

export const Tools: InteractTool[] = [
  {
    name: "Hand",
    icon: PanToolIcon,
  },
  {
    name: "Wall",
    icon: TimelineIcon,
  },
  {
    name: "Rectangle",
    icon: CropSquareIcon,
  },
  {
    name: "Cutout",
    icon: TextureIcon,
  },
  {
    name: "Door",
    icon: MeetingRoomIcon,
  },
  {
    name: "Measure",
    icon: StraightenIcon,
  },
  {
    name: "Note",
    icon: StickyNote2Icon,
  },
  {
    name: "Delete",
    icon: DeleteIcon,
  },
  {
    name: "Align",
    icon: OpenWithIcon,
  },
];
