import { MailIcon, SearchIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "planar-ui"

export const Default = () => (
  <div className="w-full max-w-sm">
    <InputGroup>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search a component…" />
    </InputGroup>
  </div>
)

export const Suffix = () => (
  <div className="w-full max-w-sm">
    <InputGroup>
      <InputGroupInput placeholder="0.625" />
      <InputGroupAddon align="end">
        <InputGroupText>rem</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  </div>
)

export const Domain = () => (
  <div className="w-full max-w-sm">
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput defaultValue="ui.planar.dev" />
    </InputGroup>
  </div>
)

export const BothSides = () => (
  <div className="w-full max-w-sm">
    <InputGroup>
      <InputGroupAddon>
        <MailIcon />
      </InputGroupAddon>
      <InputGroupInput placeholder="team" />
      <InputGroupAddon align="end">
        <InputGroupText>@planar.dev</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  </div>
)
