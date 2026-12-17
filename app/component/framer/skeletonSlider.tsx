"use client";

import { ConfigProvider, Skeleton, theme } from "antd";
import { useTheme } from "next-themes";

interface FrameType {
  column?: number | null;
  component: "properti" | "companies";
}

const SkeletonSlider = ({ column, component }: FrameType) => {
  const { resolvedTheme } = useTheme();

  if (component == "properti") {
    return (
      <div className="col-span-full grid max-md:screengrid-cols-1 max-laptop:grid-cols-2 laptop:grid-cols-3 justify-between items-start laptop:gap-5 desktop:gap-7 w-full">
        {Array.from({ length: column as number }).map((_, index) => (
          <div
            key={index}
            className="flex border border-grey-15 max-md:col-span-full justify-around w-full h-full flex-col gap-8 p-6 laptop:p-7 desktop:p-10 rounded-lg"
          >
            <ConfigProvider
              theme={{
                algorithm: resolvedTheme == "light" ? theme.defaultAlgorithm : theme.darkAlgorithm,
              }}
            >
              <Skeleton.Image active className="!w-full !h-auto !aspect-[3/4] rounded-lg" />
              <div className="flex flex-col gap-2">
                <Skeleton active title={{ width: "60%" }} paragraph={{ rows: 2, width: "100%" }} />
              </div>
              <div className="flex flex-wrap w-full gap-1">
                {Array.from({ length: 3 }).map((__, i) => (
                  <Skeleton.Button key={i} active size="small" className="!w-24" />
                ))}
              </div>
              <div className="flex w-full justify-start items-center">
                <Skeleton.Button active size="small" className="!w-16" />
              </div>
              <div className="flex justify-between w-full items-end gap-4">
                <Skeleton active title={false} paragraph={{ rows: 2, width: 80 }} />
                <Skeleton.Button active size="large" className="!h-12 !w-40" />
              </div>
            </ConfigProvider>
          </div>
        ))}
      </div>
    );
  }

  if (component == "companies") {
    return (
      <div className={`w-full col-span-full min-h-fit  rounded-2xl flex gap-5 desktop:gap-7 p-4 `}>
        {Array.from({ length: column as number }).map((iten, index) => (
          <div key={index} className="w-full border border-grey-60 dark:border-grey-15 rounded-lg  flex flex-col gap-10 p-6 laptop:p-10 desktop:p-12 ">
            <ConfigProvider
              theme={{
                algorithm: resolvedTheme == "light" ? theme.defaultAlgorithm : theme.darkAlgorithm,
              }}
            >
              <div className="flex justify-between items-center">
                <div className="w-full flex flex-col gap-2">
                  <Skeleton rootClassName="!w-1/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                  <Skeleton rootClassName="!w-3/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                </div>
                <Skeleton.Button className="!h-[54px] !w-[15vh]" active size="small" />
              </div>
              <div className="flex justify-between items-center">
                <div className="flex w-full flex-col gap-2">
                  <Skeleton rootClassName="!w-2/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                  <Skeleton rootClassName="!w-4/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                </div>
                <div className="flex w-full flex-col gap-2">
                  <Skeleton rootClassName="!w-2/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                  <Skeleton rootClassName="!w-4/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <Skeleton rootClassName="!w-1/6" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                <Skeleton className="!pl-2" rootClassName="!w-2/7" active title={false} paragraph={{ rows: 1, width: "100%" }} />
                <Skeleton className="!pl-4" rootClassName="!w-full" active title={false} paragraph={{ rows: 2, width: "100%" }} />
              </div>
            </ConfigProvider>
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export default SkeletonSlider;
