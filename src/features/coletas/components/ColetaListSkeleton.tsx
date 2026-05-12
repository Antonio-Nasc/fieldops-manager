import { View } from "react-native";

const skeletonRows = ["one", "two", "three", "four"];

export function ColetaListSkeleton() {
  return (
    <View className="px-5 pb-6">
      {skeletonRows.map((row) => (
        <View
          className="mb-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          key={row}
        >
          <View className="flex-row items-start justify-between">
            <View className="h-4 w-24 rounded bg-slate-200" />
            <View className="h-7 w-24 rounded-full bg-slate-200" />
          </View>
          <View className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
          <View className="mt-3 h-4 w-full rounded bg-slate-100" />
          <View className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
          <View className="mt-5 h-px bg-slate-100" />
          <View className="mt-4 flex-row justify-between">
            <View className="h-8 w-28 rounded bg-slate-100" />
            <View className="h-8 w-28 rounded bg-slate-100" />
          </View>
        </View>
      ))}
    </View>
  );
}
