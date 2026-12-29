<script lang="ts">
  import * as Card from "#lib/components/ui/card/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import { Badge } from "#lib/components/ui/badge/index.js";
  import { Separator } from "#lib/components/ui/separator/index.js";
</script>

<main class="flex flex-col items-center justify-center min-h-screen px-6">
  <Card.Root class="max-w-2xl w-full text-center space-y-8">
    <Card.Header>
      <Card.Title class="text-3xl font-bold tracking-tight">
        Welcome to svelment
      </Card.Title>
      <Card.Description>
        The open-source Remult admin panel built with SvelteKit, MySQL, and
        Better-Auth.
      </Card.Description>
    </Card.Header>

    <Card.Content class="grid gap-4 md:grid-cols-2">
      <Card.Root>
        <Card.Header>
          <Card.Title>SvelteKit</Card.Title>
          <Card.Description>Modern reactive web framework.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge variant="secondary">Svelte 5</Badge>
          <Badge variant="secondary">Runes</Badge>
        </Card.Content>
      </Card.Root>
      <Card.Root>
        <Card.Header>
          <Card.Title>MySQL</Card.Title>
          <Card.Description>Reliable relational database.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge variant="secondary">Knex</Badge>
          <Badge variant="secondary">SQL</Badge>
        </Card.Content>
      </Card.Root>
      <Card.Root>
        <Card.Header>
          <Card.Title>Better-Auth</Card.Title>
          <Card.Description>
            Authentication and session management.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge variant="secondary">Auth</Badge>
          <Badge variant="secondary">Sessions</Badge>
        </Card.Content>
      </Card.Root>
      <Card.Root>
        <Card.Header>
          <Card.Title>Remult</Card.Title>
          <Card.Description>Full-stack CRUD framework.</Card.Description>
        </Card.Header>
        <Card.Content>
          <Badge variant="secondary">Type-safe</Badge>
          <Badge variant="secondary">API</Badge>
        </Card.Content>
      </Card.Root>
    </Card.Content>

    <Card.Footer class="flex justify-between items-center">
      <Separator orientation="vertical" class="h-6" />
      <Button
        variant="outline"
        href="https://github.com/muhreezky/svelment"
        target="_blank"
      >
        GitHub
      </Button>
    </Card.Footer>
  </Card.Root>
</main>
