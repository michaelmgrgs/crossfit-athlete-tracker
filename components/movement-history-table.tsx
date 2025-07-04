import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface MovementHistoryTableProps {
  movement: any
}

export function MovementHistoryTable({ movement }: MovementHistoryTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Weight</TableHead>
          <TableHead>Reps</TableHead>
          <TableHead>Sets</TableHead>
          <TableHead className="text-right">Notes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {movement.history?.map((entry: any, i: number) => (
          <TableRow key={i}>
            <TableCell>{entry.date}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {entry.weight}
                {entry.weight === movement.personalRecord && <Badge className="bg-yellow-500">PR</Badge>}
              </div>
            </TableCell>
            <TableCell>{entry.reps}</TableCell>
            <TableCell>{entry.sets}</TableCell>
            <TableCell className="text-right">
              {i === 0 ? "Latest session" : i === movement.history.length - 1 ? "First recorded" : ""}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
