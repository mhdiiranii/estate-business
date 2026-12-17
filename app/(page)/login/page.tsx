"use client";

import { LogInType } from "@/app/models/types/user";
import { LogInSchema } from "@/app/models/zod/LogIn";
import { Button, Form, Input, message } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import z from "zod";
import { FaArrowLeft, FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { RangeThems } from "@/app/themes";

const LogeIn = () => {
  const [form] = Form.useForm();
  const router = useRouter();

  const handleFinish = async (values: LogInType) => {
    try {
      LogInSchema.parse(values);

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.username, password: values.password }),
      });

      const data = await res.json();

      if (!res.ok) {
        form.setFields([
          { name: "username", errors: [data.error || "Invalid email or password"] },
          { name: "password", errors: [data.error || "Invalid email or password"] },
        ]);
        return;
      }

      message.success("Logged in successfully!");
      router.push("/");
      router.refresh();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const err = error.issues.map((item) => ({
          name: [item.path[0]],
          errors: [item.message],
        }));
        form.setFields(err);
      }
    }
  };

  return (
    <div className="w-full min-h-[100vh]  flex flex-col justify-center items-center p-6">
      <div className="w-full absolute top-0 flex justify-between items-center p-8 ">
        <Link href="/" className="flex items-center gap-2 !text-black dark:!text-white hover:!text-purple-60 dark:hover:!text-purple-60 transition-colors">
          <FaArrowLeft />
          Back to Home
        </Link>
        <RangeThems />
      </div>
      <Form
        form={form}
        size="large"
        layout="vertical"
        className="!flex drop-shadow-xs max-lg:h-[60vh] drop-shadow-grey-60 !flex-col !justify-center !items-center !py-6 !px-10 rounded-lg border border-grey-60 shadow-md shadow-grey-60 "
        onFinish={handleFinish}
      >
        <Form.Item<LogInType>
          className="!w-full text-red-500"
          label={<span className="text-black dark:text-white">Email</span>}
          name="username"
          rules={[{ required: true, message: "Please input your email!" }]}
        >
          <Input className="!bg-inherit shadow-xs shadow-grey-60 dark:!text-white !text-black" autoComplete="email" type="email" />
        </Form.Item>

        <Form.Item<LogInType>
          label={<span className="text-black dark:text-white">Password</span>}
          name="password"
          rules={[{ required: true, message: "Please input your password!" }]}
        >
          <Input.Password
            autoComplete="current-password"
            className="!bg-inherit shadow-xs shadow-grey-60 dark:!text-white !text-black"
            iconRender={(visible) => (visible ? <FaRegEye /> : <FaRegEyeSlash />)}
          />
        </Form.Item>

        <Form.Item label={null} className="!w-full">
          <div className="w-full flex flex-col gap-2">
            <Button type="primary" htmlType="submit">
              Login
            </Button>
            <Button href="/login/register" type="link" className="!border !border-blue-700">
              Sign Up
            </Button>
          </div>
        </Form.Item>
      </Form>
    </div>
  );
};

export default LogeIn;